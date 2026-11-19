# HotelIQ — AI-Powered Hotel Intelligence & Recommendation

<p align="center">
  <strong>Predict hotel room prices · Explain predictions · Discover similar hotels</strong>
</p>

HotelIQ is a machine-learning web application concept for analyzing hotel information and estimating a hotel's nightly room price. It also presents similar hotels and a feature-influence visualization to help users understand the result.

---

## Screenshots

### HotelIQ dashboard

![HotelIQ dashboard]("Screenshots\Screenshot 2026-11-19 122507.png")

### SHAP feature influence

![SHAP feature influence]("Screenshots\Screenshot 2026-11-19 122529.png")

---

## Features

- **Hotel price prediction:** estimates a nightly room price from the supplied hotel details.
- **Similar hotel recommendations:** displays hotels identified as similar to the entered hotel.
- **Feature influence visualization:** displays positive and negative feature contributions in a horizontal chart.
- **Model performance panel:** presents regression evaluation metrics.
- **Interactive dashboard:** accepts hotel information and displays analysis results.

## Input details shown in the dashboard

| Input | Meaning |
|---|---|
| Rating | Hotel rating |
| Review Score | Review-based score |
| Amenities | Number of amenities |
| City Distance (km) | Distance from the city |
| Airport Distance (km) | Distance from the airport |
| Category | Hotel category |
| Rooms | Number of rooms |
| Season | Off-season, Shoulder, or Peak |

## Technology stack

The project architecture discussed for HotelIQ uses:

- **Backend:** Python, Flask
- **Machine learning / data:** Pandas, NumPy, scikit-learn
- **Explainability:** SHAP
- **Frontend:** HTML, CSS, JavaScript
- **Visualization:** Chart.js
- **Dataset:** CSV file (`hotels.csv`)

> Verify the exact libraries and algorithms against your current `app.py` and `requirements.txt` before presenting this list as the final implementation stack.

## How the application works

1. The user enters hotel details in the dashboard.
2. JavaScript collects the form values and sends them to the Flask API.
3. The backend prepares the input in the format expected by the trained model.
4. The machine-learning model estimates the room price.
5. The application obtains similar hotels and feature-influence values.
6. Flask returns the analysis as JSON.
7. The frontend updates the price, confidence range, chart, recommendations, and performance metrics.

## Model performance shown in the screenshot

| Metric | Displayed value |
|---|---:|
| R² | 0.300 |
| MAE | ₹1,561 |
| RMSE | ₹1,893 |
| MAPE | 12.42% |
| Within ±20% | 83% |

**Interpretation:** The displayed R² of 0.300 indicates that the model explains a limited share of the variation in the target values. The error metrics provide additional information, but the dashboard values alone are not enough to claim that the model is highly accurate. Explain how each metric was calculated and whether it was measured on a held-out test set.

## API

The frontend discussed for this project sends a `POST` request to:

```text
/api/analyze
```

with a JSON payload containing the hotel input fields. The exact request and response schema should be checked in the current `app.py` and `static/app.js`.

## Project structure

A possible structure for the project is:

```text
HotelIQ/
├── app.py
├── data/
│   └── hotels.csv
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── app.js
├── requirements.txt
└── README.md
```

Adjust this tree to match the actual files in your repository.

## Setup and run

Run commands from the directory that contains `app.py` and `requirements.txt`.

### 1. Create and activate a virtual environment

**Windows PowerShell**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**Linux / macOS**

```bash
python3 -m venv venv
source venv/bin/activate
```

### 2. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Start the application

```bash
python app.py
```

Open the local address printed by Flask in your browser (commonly `http://127.0.0.1:5000/`, if the app uses Flask's default development server settings).

## Important implementation checks

Before submitting or demonstrating the project, verify:

- The dataset source, number of records, target column, and feature columns.
- Missing-value handling and categorical encoding.
- That training and prediction use the same preprocessing steps.
- That preprocessing is fitted only on training data to avoid data leakage.
- The model type, hyperparameters, and train/test split used in the actual code.
- How the 95% range is calculated; do not call it a statistically valid prediction interval unless the method supports that interpretation.
- That the SHAP values correspond to the displayed prediction and model.
- That the evaluation metrics are calculated on unseen test data.

## Limitations and future improvements

- Expand and validate the hotel dataset across more cities and seasons.
- Evaluate the model with cross-validation and compare multiple regression algorithms.
- Validate the uncertainty interval with an appropriate prediction-interval method.
- Add data validation and clearer error handling.
- Add filters such as city, budget, hotel category, and travel dates.
- Periodically retrain the model as hotel prices and market conditions change.

---

*This README describes the project design and the dashboard screenshots supplied for documentation. Confirm implementation-specific details against the current source code and dataset before final submission.*
