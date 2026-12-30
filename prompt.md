# COMPLETE NOTEBOOK CREATION PROMPT
## HawaWatch Pakistan — Notebook 03: Feature Engineering and Machine Learning

Act as a senior Data Scientist, Machine Learning Engineer, and Python instructor. Your task is to develop a complete, professionally structured, educational Jupyter Notebook for my project **HawaWatch Pakistan**.

The notebook must not simply contain code that trains a model. It must teach me the complete process of converting an already-cleaned daily air-quality dataset into a properly evaluated Machine Learning model.

I am a BS Data Science student. I want to understand the logic behind every operation, not just copy and execute code.

---

# 1. Project Background

**Project Name:** HawaWatch Pakistan

**Project Goal:** Develop a Pakistan-focused air-quality analytics and forecasting application.

The application has three major components:

1. Historical air-quality data analytics.
2. Next-day city-level PM2.5 concentration prediction using Machine Learning.
3. A RAG-based knowledge assistant for air-quality, environmental policies, and health guidelines.

We are currently working on the Machine Learning component.

The purpose of this notebook is to train a model that predicts:

**The next day's average PM2.5 concentration for a particular city.**

This is a supervised Machine Learning regression problem.

The predicted target should be expressed in µg/m³, provided that this is the confirmed unit in the dataset.

# 2. Strict Technology Restrictions

Use ONLY the following Python libraries:

- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn

Do not import or use:

- Joblib
- Pickle
- XGBoost
- LightGBM
- CatBoost
- TensorFlow
- PyTorch
- Statsmodels
- Any other third-party data science or Machine Learning library.

Python built-in functionality may be used where necessary.

**Important:** Do not save or serialize the trained model in this notebook. Do not implement Joblib or any alternative model-persistence mechanism. The focus is feature engineering, training, understanding, and evaluating the model. Model saving and FastAPI integration will be handled separately in a later development phase.

# 3. Existing Project Progress

The following stages have already been completed:

### Notebook 01 — Data Inspection and EDA

Filename:

`01_data_inspection.ipynb`

We have already performed our initial Exploratory Data Analysis, including:

- Dataset inspection.
- Univariate analysis.
- Bivariate analysis.
- PM2.5 distribution analysis.
- PM2.5 relationships with PM10, relative humidity, and wind speed.
- Correlation matrix.
- Correlation heatmap.
- Other initial visualizations.

Do not recreate Notebook 01.

### Notebook 02 — Data Cleaning and Preprocessing

Filename:

`02_data_cleaning_preprocessing.ipynb`

We have already completed the data-cleaning and preprocessing stage.

Our work included:

- Missing-value investigation.
- Duplicate investigation.
- Data type validation.
- Date and timestamp handling.
- City validation.
- Pollutant and weather-data validation.
- Time-series inspection.
- Temporal gap investigation.
- Outlier investigation.
- Cleaning and preprocessing.
- Daily aggregation of PM2.5 data.

Do not restart the cleaning process or repeat the entire EDA.

Our cleaned, daily-aggregated dataset is:

`Data set 1.csv`

This is the dataset we want to use for Notebook 03.

# 4. Project Directory Structure

Our project follows this structure:

```text
HawaWatch-Pakistan/
│
├── backend/
│   ├── datasets/
│   │   ├── Training/
│   │   ├── Testing/
│   │   └── Data set 1.csv
│   │
│   ├── rag_docs/
│   │
│   └── requirements.txt
│
├── notebooks/
│   ├── 01_data_inspection.ipynb
│   ├── 02_data_cleaning_preprocessing.ipynb
│   └── 03_feature_engineering_model.ipynb
│
├── DOCS/
│
├── frontend/
│
└── venv/
```

Create the new notebook here:

`notebooks/03_feature_engineering_model.ipynb`

The expected dataset location is:

`backend/datasets/Data set 1.csv`

Because the notebook is inside the `notebooks` directory, the expected relative path is:

`../backend/datasets/Data set 1.csv`

Keep the dataset path in one clearly identifiable configuration cell so I can change it easily if necessary.

Never modify or overwrite the original CSV.

# 5. Main Machine Learning Objective

Our primary objective is to build a model that forecasts the next calendar day's average PM2.5 concentration.

For example:

| City | Date | Current PM2.5 | Next-day PM2.5 |
|---|---|---:|---:|
| Lahore | 2024-01-01 | 120 | 135 |
| Lahore | 2024-01-02 | 135 | 128 |
| Lahore | 2024-01-03 | 128 | 140 |
| Karachi | 2024-01-01 | 65 | 70 |

The model should learn relationships between historical observations and the next day's PM2.5 concentration.

The target variable should eventually be named:

`next_day_pm25`

However, inspect the actual CSV schema before deciding on column mappings.

Do not blindly assume column names.

# 6. Notebook Structure and Required Sections

Build the notebook using properly separated Markdown and code cells.

Every major section must begin with a Markdown heading.

The notebook should contain the following sections.

## SECTION 01 — Introduction to Feature Engineering

Explain:

- What feature engineering is.
- Why feature engineering is important in Machine Learning.
- Difference between raw features and engineered features.
- What a target variable is.
- What X and y represent.
- Why our project needs time-based feature engineering.
- Why time-series forecasting is different from ordinary tabular regression.

Connect every explanation to our PM2.5 forecasting problem.

Include a small practical example.

Do not start coding before explaining the concepts.

## SECTION 02 — Importing Libraries and Loading Dataset

Import only the five permitted libraries.

Load `Data set 1.csv` using Pandas.

Display:

- First five rows.
- Last five rows.
- Dataset shape.
- Column names.
- Data types.
- Missing values.
- Number of unique cities.
- Unique city names.
- Minimum and maximum dates.
- Number of observations per city.

Use the actual dataset structure.

Do not invent column names or assume that the file contains features that have not been verified.

## SECTION 03 — Understanding the Dataset for Machine Learning

Before creating features, carefully investigate the actual dataset.

Identify:

1. The date column.
2. The city column.
3. The PM2.5 column.
4. Other pollutant columns, if present.
5. Weather-related columns, if present.
6. Any other useful columns.

Create a clear column-mapping configuration.

If the expected columns cannot be identified confidently, stop and explain which column needs to be mapped manually.

Investigate:

- Whether each city has daily observations.
- Whether there are duplicate city-date records.
- Whether the dataset contains missing dates.
- Whether each city has sufficient historical coverage.
- Whether the target column contains missing or invalid values.

Do not silently aggregate or remove duplicate observations.

Do not restart the entire cleaning process. This section should perform only the checks necessary for reliable Machine Learning.

## SECTION 04 — Understanding the Prediction Problem

Explain the prediction process using a real example.

We have information for date T.

We want to predict:

PM2.5 on date T + 1.

Explain the difference between:

- Feature date.
- Forecast date.
- Actual target.
- Prediction.

Create an illustrative table showing how a model receives historical information and produces a next-day estimate.

Explain why we must never give the model the actual next-day PM2.5 value as an input.

## SECTION 05 — Target Variable Creation

Create the target variable:

`next_day_pm25`

The target must represent the PM2.5 concentration on the immediately following calendar day for the same city.

Important requirements:

- Perform the operation separately for each city.
- Sort observations chronologically.
- Never allow observations from one city to affect another city.
- Use a forward shift within each city.
- Validate that the next observation is actually the next calendar day.
- Do not treat the next available observation as the next day when dates are missing.
- Handle records without a valid next-day target appropriately.
- Preserve the target date in a separate column if useful.

Explain `groupby()`, `shift(-1)`, and why a forward shift is appropriate for creating a future target.

Demonstrate the transformation using a small example.

## SECTION 06 — Feature Engineering: Lag Features

Explain lag features in depth.

Create suitable historical PM2.5 predictors.

At minimum, investigate:

1. Current-day PM2.5: `pm25_t`
2. Previous calendar day's PM2.5: `pm25_lag_1`
3. PM2.5 from seven calendar days earlier: `pm25_lag_7`

Explain why these features might help our model learn pollution patterns.

Important implementation rules:

- Use city-wise operations.
- Sort by date before calculating lags.
- Verify calendar gaps.
- Do not allow a row-shift to incorrectly represent a one-day or seven-day lag when observations are missing.
- Where a required historical date does not exist, retain a missing value rather than pretending that the preceding available observation is the correct calendar lag.

Explain every operation and display the resulting columns.

## SECTION 07 — Rolling Features

Explain what rolling statistics are and why they are useful for time-series forecasting.

Create:

`pm25_roll7_past`

This should represent the mean PM2.5 concentration across the seven completed calendar days before the forecast issue date.

For a prediction made using information available on date T, the rolling feature must use observations from dates before T, not date T+1 or later.

Important:

- Use city-wise calculations.
- Ensure that the rolling window uses historical observations only.
- Shift values before calculating rolling means when using row-based rolling operations.
- Do not silently treat seven available rows as seven consecutive calendar days.
- Define an appropriate completeness requirement for the seven-day period.
- If the historical window is incomplete, leave the rolling feature missing.

Explain:

- What a rolling window is.
- What `rolling()` does.
- Why `shift()` matters.
- How leakage can happen in rolling features.
- Why historical averages may help PM2.5 forecasting.

Display an example of the resulting rolling feature.

## SECTION 08 — Calendar Feature Engineering

Explain why calendar features can be useful in air-quality forecasting.

Create suitable calendar features from the forecast date:

- Month.
- Day of week.
- Day of year.

Use the date for which we are forecasting, not an incorrectly shifted or future-observation-derived value.

Explain how these features could help the model learn seasonal and weekday patterns.

Do not create unnecessary calendar columns without explaining their purpose.

## SECTION 09 — Additional Features from the Dataset

Investigate whether other columns can legitimately improve our prediction.

Potential features include:

- PM10.
- NO2.
- SO2.
- CO.
- O3.
- Relative humidity.
- Temperature.
- Wind speed.
- Wind direction.
- Atmospheric pressure.
- Other available weather measurements.

Only use columns that actually exist.

Apply the following forecast-availability rule:

A feature is permitted only if its value would genuinely be known at the time the next-day prediction is issued.

Same-day observations may be used when they are available at the end of the completed day.

Do not use:

- Actual next-day pollutant measurements.
- Actual next-day weather measurements that would not yet be known.
- Historical reanalysis weather for the target day as though it were a weather forecast.
- Any column derived from the target variable or future information.

Explain why each selected additional feature is suitable.

Keep the feature selection understandable and defensible.

## SECTION 10 — Final Feature and Target Selection

Construct the final modelling dataset.

Separate:

`X` — Independent variables / features.

`y` — Dependent variable / target.

The initial candidate predictors should include:

- City.
- Current-day PM2.5.
- Previous-day PM2.5.
- Seven-day lag.
- Previous-seven-day rolling mean.
- Forecast-date calendar features.
- Other approved predictors only when available.

Inspect the final feature columns.

Display:

- X shape.
- y shape.
- X head.
- y head.
- Missing values in selected features.
- Missing target records.
- Feature data types.

Explain why the selected features are useful.

Do not include the target column, target date's actual pollutant measurements, or any future-derived information in X.

## SECTION 11 — Missing Values in Engineered Features

Explain why missing values appear after feature engineering.

Examples:

- The first observation of a city has no previous-day lag.
- The first seven days may not have a complete rolling window.
- Missing calendar dates can result in unavailable historical features.

Investigate missingness in the engineered dataset.

Decide whether rows with missing essential features should be excluded or whether suitable imputations are justified.

Do not automatically fill all missing values with zero.

Do not use backward filling or future-based interpolation.

Where imputation is appropriate, use scikit-learn preprocessing tools inside the Machine Learning pipeline so that the imputation values are learned from training data only.

Explain the decision clearly.

## SECTION 12 — Understanding Data Leakage

This section is extremely important.

Explain data leakage in simple but technically accurate language.

Cover:

- Target leakage.
- Future information leakage.
- Train/test leakage.
- Incorrect rolling-window leakage.
- Cross-city leakage.
- Weather reanalysis leakage.

Give concrete examples of how leakage could produce unrealistic model performance.

Include a final leakage checklist that we can use to audit our features.

## SECTION 13 — Chronological Train, Validation, and Test Split

Explain why time-series forecasting must not use a normal random train-test split.

We need three sets:

1. Training data.
2. Validation data.
3. Testing data.

Use an indicative chronological division:

- 70% earliest dates: Training.
- 15% next dates: Validation.
- 15% latest dates: Final Testing.

The exact split should be adjusted if the dataset is too short.

Important requirements:

- Use common date cutoffs across all cities.
- Split using unique chronological forecast dates, not arbitrary row positions.
- Use target dates when assigning examples to the chronological periods.
- Do not shuffle observations.
- Do not randomly split the dataset.
- Ensure that observations belonging to the same date are not distributed across different sets.
- Explain the final date ranges for each split.

Display the number of observations and date coverage in every split.

Also display how many observations each city contributes to the training, validation, and testing sets.

Explain why chronological splitting reflects a more realistic forecasting scenario.

## SECTION 14 — Understanding Machine Learning Pipelines

Before model training, explain:

- What a Machine Learning pipeline is.
- Why pipelines are useful.
- What preprocessing means.
- What an imputer does.
- What categorical encoding means.
- Why preprocessing should be fitted only on training data.

Use scikit-learn's:

- `Pipeline`
- `ColumnTransformer`
- `SimpleImputer`
- `OneHotEncoder`

Handle city as a categorical variable.

Use an appropriate numerical preprocessing strategy.

Use `handle_unknown='ignore'` with OneHotEncoder where suitable, so previously unseen city categories do not cause a basic encoding error.

Make sure the complete preprocessing process is fitted on the training data only.

Do not unnecessarily introduce complicated preprocessing.

## SECTION 15 — Establishing a Baseline Model

Before training a sophisticated model, create a simple persistence baseline.

The baseline should predict the next day's PM2.5 concentration using the latest available PM2.5 value on the forecast issue date.

In our case:

`Predicted next-day PM2.5 = Current-day PM2.5`

Explain:

- What a baseline model is.
- Why we need it.
- Why a Machine Learning model should be compared against a simple baseline.
- Why a sophisticated model is not necessarily better.

Calculate the baseline performance using the validation data.

Do not use final test results to make model-selection decisions.

## SECTION 16 — Random Forest Regression

Our primary Machine Learning model will be:

`RandomForestRegressor`

Explain Random Forest Regression in depth before writing the training code.

Cover:

- What a decision tree is.
- How a decision tree makes predictions.
- What a random forest is.
- Why multiple trees are used.
- Bootstrap sampling.
- Random feature selection.
- How predictions are combined.
- Why Random Forest can work well with nonlinear relationships.
- Advantages and limitations of Random Forest.
- Important hyperparameters.

Discuss important parameters such as:

- `n_estimators`
- `max_depth`
- `min_samples_split`
- `min_samples_leaf`
- `max_features`
- `random_state`
- `n_jobs`

Explain what these parameters control and their practical impact.

Build the model using a scikit-learn Pipeline.

Use the preprocessing pipeline created earlier.

Train on training data only.

Evaluate on validation data.

Do not use the test set for tuning or selecting model parameters.

## SECTION 17 — Optional Linear Regression Comparison

Only after the persistence baseline and Random Forest model are functioning correctly, optionally introduce:

`LinearRegression`

Explain the basic idea of Linear Regression and why it can serve as a simple comparison.

Use an appropriate scikit-learn preprocessing pipeline.

Compare its validation performance with:

- Persistence baseline.
- Random Forest Regression.

Keep this section optional. Do not let it delay or replace the primary Random Forest implementation.

## SECTION 18 — Model Evaluation

Explain regression evaluation metrics in depth.

We must calculate:

### 1. Mean Absolute Error (MAE)

Explain the formula and what it means in practical PM2.5 forecasting.

### 2. Root Mean Squared Error (RMSE)

Explain why larger errors receive more penalty.

Calculate RMSE using:

`np.sqrt(mean_squared_error(...))`

### 3. R-squared (R²)

Explain the coefficient of determination.

Discuss why R² can be negative and why a higher R² does not automatically mean the model is suitable for forecasting.

Use scikit-learn metrics.

Create a clear validation comparison table containing:

- Persistence baseline.
- Random Forest.
- Linear Regression, if implemented.

Include MAE, RMSE, and R² where calculable.

Explain the results using the actual values produced by the notebook.

Do not invent performance values or claim the model is good before observing its results.

## SECTION 19 — Final Testing

After completing all modelling decisions using validation data:

1. Keep the selected model configuration fixed.
2. Evaluate the selected model on the untouched test dataset.
3. Evaluate the persistence baseline on the same test dates.
4. Calculate MAE, RMSE, and R².
5. Compare the final results.
6. Report the exact test date range.
7. Report the number of test observations.
8. Report the number of test observations per city.

Do not repeatedly tune the model using test results.

Explain whether the Random Forest model actually improves over the persistence baseline.

If it does not, report that honestly.

## SECTION 20 — Visualization of Model Performance

Use Matplotlib and Seaborn to create clear, professional Machine Learning visualizations.

Include:

1. Actual vs. predicted PM2.5 scatterplot.
2. Actual vs. predicted PM2.5 comparison over time.
3. Prediction residual distribution.
4. Residuals vs. predicted values.
5. MAE comparison between the baseline and trained models.
6. Model performance comparison by city.
7. Feature importance visualization for Random Forest.
8. Training, validation, and testing date coverage visualization.

For every chart:

- Include a meaningful title.
- Label both axes.
- Display the correct units.
- Use readable sizing.
- Include a legend when necessary.
- Explain what the chart tells us.

Avoid unnecessary decorative plots.

Do not repeat the full EDA from Notebook 01. These visualizations should focus on forecasting and model performance.

For feature importance, explain that importance indicates how the trained model uses features; it does not establish causation.

## SECTION 21 — Feature Importance and Model Interpretation

Explain how Random Forest feature importance works.

Extract feature names from the preprocessing pipeline where possible.

Display the importance of the selected features in descending order.

Explain:

- Which features appear most influential.
- Which features appear less influential.
- Whether lag features contribute.
- Whether city and calendar information contribute.
- What limitations feature importance has.

Base all interpretations on the actual trained model output.

Do not make unsupported scientific claims about why pollution increases or decreases.

## SECTION 22 — Final Model Summary

Create a final summary containing:

- Dataset used.
- Dataset date range.
- Cities included.
- Target variable.
- Selected features.
- Train/validation/test date ranges.
- Baseline model results.
- Random Forest model results.
- Final test MAE.
- Final test RMSE.
- Final test R².
- Whether Random Forest outperformed the baseline.
- Important limitations.

Clearly state that this is an academic forecasting prototype based on the available dataset, not an official air-quality warning system.

Do not claim that results from the available cities automatically represent every city in Pakistan.

## SECTION 23 — Final Leakage and Quality Audit

Create a final checklist and verify:

- [ ] Target represents the immediately following calendar day.
- [ ] All historical features are calculated within the correct city.
- [ ] Lag features respect actual calendar dates.
- [ ] Rolling features use only completed historical days.
- [ ] No next-day actual pollutant values are included in X.
- [ ] No unavailable future weather information is included.
- [ ] No random train/test splitting has been performed.
- [ ] All cities use common chronological cutoffs.
- [ ] Preprocessing is fitted on training data only.
- [ ] Validation data is used for model selection.
- [ ] Final testing is performed only after model selection.
- [ ] The model is compared against persistence.
- [ ] Results and limitations are reported honestly.

---

# 7. Educational and Teaching Requirements

These instructions are extremely important.

I do not want a notebook containing unexplained code.

For every major operation, follow this sequence:

**1. Concept:** Explain the concept in simple English.

**2. Purpose:** Explain why we need it in HawaWatch Pakistan.

**3. Working:** Explain how the operation works internally or mathematically, where useful.

**4. Code:** Provide the implementation.

**5. Parameters:** Explain important function parameters.

**6. Output interpretation:** Explain what the resulting output tells us.

Use practical examples involving Lahore, Karachi, Islamabad, Peshawar, and Quetta where appropriate.

Do not assume that I already understand advanced Machine Learning concepts.

Do not unnecessarily explain basic Python concepts such as loops, variables, or simple DataFrame selection unless they are relevant to the operation.

I have already studied the fundamentals of Pandas, NumPy, Matplotlib, Seaborn, and introductory Machine Learning.

Focus on teaching me the concepts required for a real-world forecasting project.

# 8. Code Quality Requirements

All code must be:

- Clean.
- Properly formatted.
- Reproducible.
- Easy to understand.
- Divided into logical cells.
- Consistent in variable naming.
- Appropriate for a student-level but professional project.

Avoid unnecessarily long code cells.

Avoid writing the entire notebook as one massive code block.

Use comments where they genuinely improve understanding.

Add meaningful validation checks and helpful error messages.

Do not create fake data to make the final model appear to work.

Do not invent dataset columns, data coverage, model scores, or findings.

If a required column is missing, explain the issue rather than silently substituting another column.

If an important implementation assumption cannot be verified, make it explicit.

# 9. Important Technical Restrictions

These are mandatory:

1. Do not use Joblib.
2. Do not save or serialize the trained model.
3. Do not import libraries outside the five permitted libraries.
4. Do not repeat Notebook 01's EDA.
5. Do not repeat Notebook 02's complete cleaning process.
6. Do not overwrite the original dataset.
7. Do not use random train/test splitting.
8. Do not allow cross-city feature contamination.
9. Do not use future information in features.
10. Do not treat the next available observation as the next calendar day when gaps exist.
11. Do not fit preprocessing on validation or testing data.
12. Do not fabricate model performance.

# 10. Expected Final Deliverable

Create a complete Jupyter Notebook:

`03_feature_engineering_model.ipynb`

Save it in:

`notebooks/03_feature_engineering_model.ipynb`

The notebook must include:

- A professional introduction.
- Explanatory Markdown sections.
- Properly separated code cells.
- Data loading and schema inspection.
- Target construction.
- Lag and rolling feature engineering.
- Calendar feature engineering.
- Leakage prevention.
- Chronological splitting.
- Scikit-learn preprocessing pipelines.
- Persistence baseline.
- Random Forest Regression.
- Optional Linear Regression.
- Model evaluation.
- Professional visualizations.
- Feature importance.
- Final performance report.
- Quality and leakage checklist.

The notebook must be executable from top to bottom, assuming the dataset is available at the configured path and its actual schema supports the implementation.

Do not merely give me the notebook's proposed outline. Create the actual `.ipynb` file.

Before delivering it, check that:

- All code cells are syntactically valid.
- Markdown and code cells are correctly organized.
- Variable names remain consistent throughout.
- All imports follow the strict library restrictions.
- No Joblib or other prohibited library is used.
- The notebook does not contain fabricated execution outputs.
- The dataset is not overwritten.

**Final instruction:** Build this as a serious, educational Machine Learning notebook for HawaWatch Pakistan. Prioritize correct forecasting methodology, prevention of data leakage, clear explanations, and honest evaluation over simply achieving a high R² score.