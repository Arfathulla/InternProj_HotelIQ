# HotelIQ — AI-Powered Hotel Intelligence & Recommendation System

## Features
- Gradient Boosting regression for hotel price prediction
- 95% prediction interval estimated from held-out residual variation
- SHAP explanations when SHAP is importable
- Safe feature-importance fallback when SHAP cannot load
- KNN-based similar hotel retrieval
- Flask REST API
- Interactive HTML/CSS/JavaScript dashboard
- Auto-generated demonstration dataset
- Model metrics: R², MAE, RMSE, MAPE, within ±20%

## Run on Windows PowerShell
```powershell
cd HotelIQ
python -m venv venv
venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```
Open http://127.0.0.1:5000

## Optional SHAP
If your machine allows the SHAP/scikit-learn binary dependencies:
```powershell
pip install -r requirements-optional.txt
```
Then restart `python app.py`.

If SHAP cannot import, HotelIQ remains usable and clearly reports that it is using the model feature-importance fallback.

## Project structure
```
HotelIQ/
├── app.py
├── requirements.txt
├── requirements-optional.txt
├── README.md
├── data/
│   └── hotels.csv       # generated automatically on first run
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```
