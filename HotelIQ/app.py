from flask import Flask, render_template, request, jsonify
import os, json, math
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.neighbors import NearestNeighbors
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

try:
    import shap
    SHAP_AVAILABLE = True
except Exception:
    shap = None
    SHAP_AVAILABLE = False

BASE = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE, 'data', 'hotels.csv')
FEATURES = ['rating','review_score','amenities_count','distance_city_km','distance_airport_km','hotel_category','rooms','season']
SEASONS = {'Off-season': 0, 'Shoulder': 1, 'Peak': 2}

app = Flask(__name__)
model = None
knn = None
scaler = None
train_X = None
train_df = None
residual_std = 0.0
metrics = {}
explainer = None


def make_dataset(path=DATA_PATH, n=1200, seed=42):
    rng = np.random.default_rng(seed)
    cities = ['Bengaluru','Mumbai','Delhi','Chennai','Hyderabad','Jaipur','Pune','Kolkata']
    names = ['Grand','Royal','Central','Comfort','Regal','Imperial','Crown','Park','Plaza','Gateway']
    rows = []
    for i in range(n):
        city = rng.choice(cities)
        rating = np.clip(rng.normal(4.1, 0.45), 2.5, 5.0)
        review = np.clip(rng.normal(8.0, 0.9), 5.0, 10.0)
        amenities = int(rng.integers(4, 21))
        dcity = float(np.clip(rng.gamma(2.0, 2.2), 0.4, 18))
        dair = float(np.clip(rng.gamma(2.2, 4.0), 0.8, 35))
        category = int(np.clip(round(rating + rng.normal(0.3, 0.7)), 1, 5))
        rooms = int(rng.integers(20, 420))
        season = rng.choice(list(SEASONS.keys()), p=[0.30,0.35,0.35])
        city_mult = {'Bengaluru':1.10,'Mumbai':1.25,'Delhi':1.15,'Chennai':1.00,'Hyderabad':0.95,'Jaipur':0.90,'Pune':0.92,'Kolkata':0.86}[city]
        price = (1600 + rating*850 + review*260 + amenities*95 + category*750 + rooms*2.2
                 - dcity*70 - dair*18 + SEASONS[season]*950) * city_mult
        price += rng.normal(0, 700)
        price = max(900, price)
        rows.append({
            'hotel_name': f"{rng.choice(names)} {city} Hotel {i+1}",
            'city': city, 'rating': round(rating,2), 'review_score': round(review,2),
            'amenities_count': amenities, 'distance_city_km': round(dcity,2),
            'distance_airport_km': round(dair,2), 'hotel_category': category,
            'rooms': rooms, 'season': season, 'price': round(price,2)
        })
    df = pd.DataFrame(rows)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    df.to_csv(path, index=False)
    return df


def load_data():
    if not os.path.exists(DATA_PATH):
        return make_dataset()
    return pd.read_csv(DATA_PATH)


def prepare_X(df):
    x = df[FEATURES].copy()
    x['season'] = x['season'].map(SEASONS).fillna(1)
    return x


def train():
    global model, knn, scaler, train_X, train_df, residual_std, metrics, explainer
    df = load_data()
    X = prepare_X(df)
    y = df['price'].astype(float)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.20, random_state=42)
    model = GradientBoostingRegressor(n_estimators=220, learning_rate=0.045, max_depth=3, random_state=42, loss='huber')
    model.fit(X_train, y_train)
    pred = model.predict(X_test)
    residual_std = float(np.std(y_test.to_numpy() - pred))
    metrics = {
        'r2': float(r2_score(y_test, pred)),
        'mae': float(mean_absolute_error(y_test, pred)),
        'rmse': float(math.sqrt(mean_squared_error(y_test, pred))),
        'mape': float(np.mean(np.abs((y_test.to_numpy()-pred) / np.maximum(np.abs(y_test.to_numpy()),1))) * 100),
        'within_20': float(np.mean(np.abs((pred-y_test.to_numpy())/np.maximum(np.abs(y_test.to_numpy()),1)) <= 0.20)*100)
    }
    train_df = df.copy()
    train_X = prepare_X(train_df)
    scaler = StandardScaler().fit(train_X)
    knn = NearestNeighbors(n_neighbors=6, metric='euclidean').fit(scaler.transform(train_X))
    explainer = None
    if SHAP_AVAILABLE:
        try:
            explainer = shap.TreeExplainer(model)
        except Exception:
            explainer = None


def vector_from_payload(p):
    values = {
        'rating': float(p.get('rating',4.0)),
        'review_score': float(p.get('review_score',8.0)),
        'amenities_count': float(p.get('amenities_count',10)),
        'distance_city_km': float(p.get('distance_city_km',3)),
        'distance_airport_km': float(p.get('distance_airport_km',10)),
        'hotel_category': float(p.get('hotel_category',4)),
        'rooms': float(p.get('rooms',100)),
        'season': p.get('season','Shoulder')
    }
    row = pd.DataFrame([values])
    row['season'] = row['season'].map(SEASONS).fillna(1)
    return row[FEATURES]


def explanation(x):
    names = FEATURES
    if explainer is not None:
        try:
            sv = explainer(x)
            vals = np.asarray(sv.values).reshape(-1)
            return [{'feature': n, 'impact': float(v), 'method':'SHAP'} for n,v in zip(names, vals)]
        except Exception:
            pass
    # Safe fallback when SHAP cannot import because of a local binary-policy problem.
    importances = np.asarray(model.feature_importances_, dtype=float)
    direction = np.sign((x.to_numpy()[0] - train_X.mean().to_numpy()))
    vals = importances * direction
    vals = vals / (np.sum(np.abs(vals)) or 1) * max(100.0, float(abs(model.predict(x)[0])*0.18))
    return [{'feature': n, 'impact': float(v), 'method':'Model feature importance fallback'} for n,v in zip(names, vals)]


def similar_hotels(x, k=5):
    distances, idx = knn.kneighbors(scaler.transform(x), n_neighbors=k+1)
    result=[]
    for d,i in zip(distances[0][1:], idx[0][1:]):
        r=train_df.iloc[int(i)]
        result.append({
            'hotel_name': r['hotel_name'], 'city': r['city'], 'rating': float(r['rating']),
            'price': float(r['price']), 'similarity': round(1/(1+float(d)),3)
        })
    return result


@app.route('/')
def home():
    return render_template('index.html', metrics=metrics, shap_available=SHAP_AVAILABLE)

@app.route('/api/analyze', methods=['POST'])
def analyze():
    try:
        p = request.get_json(force=True) or {}
        x = vector_from_payload(p)
        # Basic validation
        if not 1 <= x.loc[0,'rating'] <= 5: raise ValueError('Rating must be between 1 and 5.')
        if not 0 <= x.loc[0,'review_score'] <= 10: raise ValueError('Review score must be between 0 and 10.')
        if x.loc[0,'amenities_count'] < 0 or x.loc[0,'rooms'] <= 0: raise ValueError('Amenities and rooms must be positive.')
        pred = float(model.predict(x)[0])
        ci = 1.96 * residual_std
        exp = explanation(x)
        sims = similar_hotels(x)
        return jsonify({
            'ok': True, 'prediction': round(pred,2),
            'confidence_interval': [round(max(0,pred-ci),2), round(pred+ci,2)],
            'explanations': exp, 'similar_hotels': sims,
            'metrics': metrics, 'explanation_method': exp[0]['method'] if exp else 'N/A'
        })
    except Exception as e:
        return jsonify({'ok':False, 'error':str(e)}), 400

@app.route('/api/metrics')
def api_metrics():
    return jsonify(metrics)

if __name__ == '__main__':
    train()
    print('HotelIQ starting...')
    print('SHAP available:', SHAP_AVAILABLE)
    print('Metrics:', json.dumps(metrics, indent=2))
    app.run(host='127.0.0.1', port=5050, debug=False)
