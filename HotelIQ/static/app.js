// ==========================================
// HOTELIQ - AI HOTEL INTELLIGENCE
// ==========================================

let chart = null;

const $ = id => document.getElementById(id);


// ==========================================
// 1. REQUIRED HTML ELEMENT CHECK
// ==========================================

function requiredElement(id) {

    const element = $(id);

    if (!element) {
        throw new Error(
            `HTML element missing: "${id}". Check templates/index.html`
        );
    }

    return element;
}


// ==========================================
// 2. COLLECT HOTEL INFORMATION
// ==========================================

function payload() {

    return {

        rating: Number(requiredElement('rating').value),

        review_score: Number(requiredElement('review_score').value),

        amenities_count: Number(requiredElement('amenities_count').value),

        distance_city_km: Number(requiredElement('distance_city_km').value),

        distance_airport_km: Number(requiredElement('distance_airport_km').value),

        hotel_category: Number(requiredElement('hotel_category').value),

        rooms: Number(requiredElement('rooms').value),

        season: requiredElement('season').value

    };

}


// ==========================================
// 3. ERROR HANDLING
// ==========================================

function showError(message) {

    const error = $('error');

    if (error) {

        error.textContent = message;

        error.classList.remove('hidden');

    }

    console.error(message);

}


function hideError() {

    const error = $('error');

    if (error) {

        error.textContent = '';

        error.classList.add('hidden');

    }

}


// ==========================================
// 4. DISPLAY SIMILAR HOTELS
// ==========================================

function displaySimilarHotels(hotels) {

    const container = requiredElement('similar');

    const count = $('similarCount');

    if (count) {
        count.textContent = hotels.length;
    }

    container.replaceChildren();

    hotels.forEach((hotel, index) => {

        const row = document.createElement('div');
        row.className = 'similar-row';

        const details = document.createElement('div');

        const name = document.createElement('div');
        name.className = 'hotel';

        name.textContent =
            `${index + 1}. ${hotel.hotel_name ?? 'Unknown Hotel'}`;

        const meta = document.createElement('div');
        meta.className = 'meta';

        meta.textContent =
            `${hotel.city ?? 'Unknown'} · ⭐ ${hotel.rating ?? 'N/A'} · Similarity ${hotel.similarity ?? 'N/A'}`;

        details.appendChild(name);
        details.appendChild(meta);

        const money = document.createElement('div');
        money.className = 'money';

        money.textContent =
            '₹' + Number(hotel.price).toLocaleString('en-IN');

        row.appendChild(details);
        row.appendChild(money);

        container.appendChild(row);

    });

}


// ==========================================
// 5. CREATE SHAP CHART
// ==========================================

function createShapChart(explanations) {

    if (typeof Chart === 'undefined') {

        throw new Error(
            'Chart.js is not loaded. Check your internet connection.'
        );

    }

    const canvas = requiredElement('shapChart');

    const labels = explanations.map(
        item => String(item.feature).replaceAll('_', ' ')
    );

    const values = explanations.map(
        item => Number(item.impact)
    );

    if (values.some(value => !Number.isFinite(value))) {
        throw new Error('Invalid SHAP contribution values received.');
    }

    if (chart) {

        chart.destroy();

        chart = null;

    }


    chart = new Chart(canvas, {

        type: 'bar',

        data: {

            labels: labels,

            datasets: [{

                label: 'Feature Contribution',

                data: values,

                // NEGATIVE = RED
                // POSITIVE = GREEN

                backgroundColor: context => {

                    return context.raw < 0

                        ? 'rgba(255, 55, 75, 0.90)'

                        : 'rgba(30, 220, 120, 0.90)';

                },

                borderColor: context => {

                    return context.raw < 0

                        ? '#ff354b'

                        : '#20e878';

                },

                borderWidth: 1,

                borderRadius: 4,

                barThickness: 20

            }]

        },


        options: {

            responsive: true,

            maintainAspectRatio: false,

            indexAxis: 'y',

            plugins: {

                legend: {
                    display: false
                }

            },

            scales: {

                x: {

                    grid: {

                        color: context =>

                            context.tick.value === 0

                                ? '#ffffff'

                                : 'rgba(255,255,255,0.25)',

                        lineWidth: context =>

                            context.tick.value === 0 ? 2 : 1

                    },

                    ticks: {

                        color: '#ffffff'

                    }

                },

                y: {

                    grid: {

                        display: false

                    },

                    ticks: {

                        color: '#ffffff',

                        font: {
                            size: 11
                        }

                    }

                }

            }

        }

    });

}


// ==========================================
// 6. UPDATE MODEL PERFORMANCE
// ==========================================

function updateMetrics(metrics) {

    requiredElement('r2').textContent =
        Number(metrics.r2).toFixed(3);

    requiredElement('mae').textContent =
        '₹' + Math.round(metrics.mae).toLocaleString('en-IN');

    requiredElement('rmse').textContent =
        '₹' + Math.round(metrics.rmse).toLocaleString('en-IN');

    requiredElement('mape').textContent =
        Number(metrics.mape).toFixed(2) + '%';

    requiredElement('within').textContent =
        Number(metrics.within_20).toFixed(0) + '%';

}


// ==========================================
// 7. DISPLAY PREDICTION
// ==========================================

function displayPrediction(data) {

    requiredElement('price').textContent =

        '₹' + Number(data.prediction).toLocaleString('en-IN');


    requiredElement('ci').textContent =

        '₹' +

        Number(data.confidence_interval[0]).toLocaleString('en-IN') +

        ' – ₹' +

        Number(data.confidence_interval[1]).toLocaleString('en-IN');


    requiredElement('method').textContent =

        'Explanation method: ' + data.explanation_method;


    updateMetrics(data.metrics);

    createShapChart(data.explanations);

    displaySimilarHotels(data.similar_hotels);


    // SHOW ALL RESULTS AFTER SUCCESS

    requiredElement('stats').classList.remove('hidden');

    requiredElement('analysisResults').classList.remove('hidden');

    requiredElement('performance').classList.remove('hidden');


}


// ==========================================
// 8. ANALYZE HOTEL
// ==========================================

async function analyzeHotel() {

    const button = $('analyze');

    if (!button) {

        console.error('Analyze button not found.');

        return;

    }

    hideError();

    button.disabled = true;

    button.textContent = 'Analyzing...';


    try {

        // COLLECT INPUTS

        const hotelData = payload();


        // BASIC INPUT VALIDATION

        for (const [key, value] of Object.entries(hotelData)) {

            if (key !== 'season' && !Number.isFinite(value)) {

                throw new Error(`Invalid value for ${key}`);

            }

        }


        if (
            hotelData.rating < 1 ||
            hotelData.rating > 5 ||
            hotelData.review_score < 0 ||
            hotelData.review_score > 10 ||
            hotelData.hotel_category < 1 ||
            hotelData.hotel_category > 5 ||
            hotelData.amenities_count < 0 ||
            hotelData.rooms < 1 ||
            hotelData.distance_city_km < 0 ||
            hotelData.distance_airport_km < 0
        ) {

            throw new Error('Please enter valid hotel information.');

        }


        // SEND REQUEST TO FLASK

        const response = await fetch('/api/analyze', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(hotelData)

        });


        // CHECK HTTP RESPONSE

        const data = await response.json();


        if (!response.ok || !data.ok) {

            throw new Error(
                data.error || `Server error: ${response.status}`
            );

        }


        // CHECK REQUIRED BACKEND DATA

        if (

            data.prediction === undefined ||

            !Array.isArray(data.confidence_interval) ||

            !data.metrics ||

            !Array.isArray(data.explanations) ||

            !Array.isArray(data.similar_hotels)

        ) {

            throw new Error(
                'Backend response is missing required prediction data.'
            );

        }


        // DISPLAY RESULTS

        displayPrediction(data);


        // SCROLL TO RESULTS

        requiredElement('stats').scrollIntoView({

            behavior: 'smooth',

            block: 'start'

        });


    }

    catch (error) {

        showError(error.message);

    }

    finally {

        button.disabled = false;

        button.textContent = 'Analyze Hotel';

    }

}


// ==========================================
// 9. INITIALIZE APPLICATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

    const button = $('analyze');

    if (!button) {

        console.error('HotelIQ: Analyze button missing.');

        return;

    }

    button.addEventListener('click', analyzeHotel);

});


// ==========================================
// IMPORTANT
//
// NO AUTOMATIC ANALYSIS ON PAGE LOAD.
//
// USER MUST CLICK ANALYZE HOTEL.
//
// RESULTS ARE DISPLAYED ONLY AFTER
// A SUCCESSFUL BACKEND RESPONSE.
// ==========================================