<div align="center">

# 🏨 HotelIQ

### AI-Powered Hotel Intelligence & Recommendation

**Predict hotel room prices. Understand the factors behind them. Discover similar hotels.**

<p>
  <img src="https://img.shields.io/badge/Python-3.x-blue?logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/Backend-Flask-black?logo=flask" alt="Flask">
  <img src="https://img.shields.io/badge/Machine%20Learning-scikit--learn-orange?logo=scikitlearn&logoColor=white" alt="scikit-learn">
  <img src="https://img.shields.io/badge/Explainability-SHAP-6A5ACD" alt="SHAP">
  <img src="https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JavaScript-E34F26" alt="Frontend">
</p>

</div>

---

## ✨ Project Overview

HotelIQ is a hotel intelligence web application designed to estimate a hotel's nightly room price using hotel-related information. Alongside the estimate, the dashboard displays similar hotels and a feature-influence chart to help users interpret the model's output.

The interface brings the analysis together in one dashboard: hotel inputs, predicted price, an estimated range, similar hotel results, feature influence, and model performance metrics.

## 🖥️ Application Preview

<div align="center">

### Main Dashboard

<img src="Users\arfat\OneDrive\Desktop\Pictures\Screenshots\Screenshot 2026-11-19 122507.png" alt="HotelIQ full dashboard showing hotel inputs, predicted price, estimated range, similar hotels, SHAP chart and model metrics" width="100%">

<sub>HotelIQ dashboard — complete analysis view</sub>

<br><br>

### SHAP Feature Influence

<img src="Users\arfat\OneDrive\Desktop\Pictures\Screenshots\Screenshot 2026-11-19 122529.png" alt="Horizontal SHAP feature influence chart with positive and negative contributions" width="85%">

<sub>Feature influence chart — green bars indicate positive contributions and red bars indicate negative contributions in the displayed explanation.</sub>

</div>

> **Screenshot note:** The images are stored in the `screenshots/` folder. Keep that folder beside this README when uploading the project to GitHub; otherwise, the preview images will not load.

---
## 🚀 Key Features

| Feature | Description |
|---|---|
| 💰 Hotel Price Prediction | Estimates the nightly price from the submitted hotel details. |
| 🏨 Similar Hotel Discovery | Displays a ranked list of similar hotels. |
| 📊 Feature Influence | Visualizes how input features contribute to the displayed prediction. |
| 📈 Model Evaluation | Shows regression metrics such as R², MAE, RMSE and MAPE. |
| 🌐 Interactive Dashboard | Presents the analysis in a single web interface. |

## 🧾 Hotel Information Inputs

The dashboard accepts the following information:

| Input | Description |
|---|---|
| Rating | Hotel rating |
| Review Score | Review score |
| Amenities | Number of amenities |
| City Distance (km) | Distance from the city |
| Airport Distance (km) | Distance from the airport |
| Category | Hotel category |
| Rooms | Number of rooms |
| Season | Off-season, Shoulder, or Peak |

## 🧠 How It Works

```text
        Hotel Details
              │
              ▼
       Web Dashboard
              │
              ▼
      JavaScript Request
              │
              ▼
        Flask Backend
              │
       ┌──────┼───────────┐
       ▼      ▼           ▼
   Price   Similar     Feature
 Prediction Hotels    Explanation
       │      │           │
       └──────┼───────────┘
              ▼
       JSON API Response
              │
              ▼
     Interactive Dashboard
```

1. A user enters hotel information.
2. The frontend sends the values to the Flask API.
3. The backend prepares the input for the model.
4. The application generates the prediction and analysis outputs.
5. The frontend displays the results and visualizations.

## 🛠️ Technology Stack

- **Language:** Python
- **Backend:** Flask
- **Data processing:** Pandas, NumPy
- **Machine learning:** scikit-learn
- **Explainability:** SHAP
- **Frontend:** HTML, CSS, JavaScript
- **Charts:** Chart.js
- **Data storage:** CSV dataset (`hotels.csv`)

*Confirm the exact libraries and algorithms against the current source code and `requirements.txt` before treating this list as a definitive implementation inventory.*

## 📊 Model Performance

The dashboard screenshot displays these values:

| Metric | Displayed result |
|---|---:|
| R² | `0.300` |
| MAE | `₹1,561` |
| RMSE | `₹1,893` |
| MAPE | `12.42%` |
| Within ±20% | `83%` |

**How to interpret this:** an R² of 0.300 indicates limited explanatory power on the evaluated data. The other metrics describe different aspects of prediction error; they should be interpreted alongside the evaluation method and test-set details. Do not describe the model as highly accurate based on one metric alone.

## 📁 Project Structure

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
├── screenshots/
│   ├── hoteliq-dashboard.png
│   └── shap-feature-influence.png
├── requirements.txt
└── README.md
```

*Update this structure if your actual repository differs.*

## ⚙️ Installation & Run

Run these commands from the project directory containing `app.py` and `requirements.txt`.

### 1. Create a virtual environment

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

### 3. Run HotelIQ

```bash
python app.py
```

Open the local URL printed by Flask in your terminal. With the default Flask development-server configuration, it is commonly:

```text
http://127.0.0.1:5000/
```

## 🔌 API Endpoint

The frontend implementation discussed for this project uses:

```http
POST /api/analyze
Content-Type: application/json
```

The exact request fields and response structure should be taken from the current `static/app.js` and `app.py` files.

## 🔍 Before Your Final Demo

- Verify the dataset source, number of rows, feature columns and target column.
- Check how missing values and categorical features are handled.
- Ensure training and prediction use the same preprocessing.
- Confirm the model algorithm and hyperparameters in the actual code.
- Verify that reported metrics are calculated on held-out data.
- Confirm the method used to calculate the displayed 95% range.
- Ensure the feature explanations correspond to the model and prediction shown.

## 🔮 Future Enhancements

- Add more hotel records and broader city coverage.
- Compare additional regression models.
- Improve uncertainty estimation and validation.
- Add search filters for city, budget and hotel category.
- Refresh the model as hotel pricing data changes.

---

<div align="center">

**HotelIQ — Turning hotel data into useful insights.**

<sub>Project documentation and screenshots. Implementation details should be verified against the repository source code.</sub>

</div>
