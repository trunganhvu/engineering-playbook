# Classical Machine Learning & Feature Engineering

> Practical reference for supervised, unsupervised, and reinforcement learning workflows, feature preparation, model selection, evaluation metrics, and gradient-boosted trees.

[Domain Index](./README.md) | [Master Index](../README.md)

## Learning Paradigms

| Paradigm | Input & Feedback | Typical Tasks | Representative Algorithms |
|---|---|---|---|
| **Supervised Learning** | Labeled `(X, y)` pairs | Classification, regression | Linear/Logistic Regression, SVM, Random Forest, XGBoost, LightGBM |
| **Unsupervised Learning** | Unlabeled `X` | Clustering, dimensionality reduction, anomaly detection | k-Means, DBSCAN, HDBSCAN, PCA, UMAP, Isolation Forest |
| **Self-Supervised Learning** | Pseudo-labels derived from `X` | Representation learning, pretraining | Masked language modeling, contrastive learning (SimCLR, CLIP) |
| **Reinforcement Learning** | State-action-reward trajectories | Sequential decision making, policy optimization | Q-Learning, DQN, PPO, RLHF / DPO alignment |

## Feature Engineering Cheat-Sheet

| Feature Type | Transformation | When to Use | Gotcha |
|---|---|---|---|
| **Numeric (skewed)** | `np.log1p`, Box-Cox, Yeo-Johnson | Heavy-tailed counts, monetary amounts | Fit power transforms on train split only |
| **Numeric (scale-sensitive)** | `StandardScaler`, `RobustScaler`, `MinMaxScaler` | Linear models, SVM, k-NN, neural nets | `RobustScaler` resists outliers using median/IQR |
| **Categorical (low cardinality)** | `OneHotEncoder(handle_unknown="ignore")` | `< 15` distinct categories in linear/NN models | High cardinality explodes feature dimension |
| **Categorical (high cardinality)** | Target encoding (out-of-fold), frequency, native cat split | Zip codes, user/product IDs in GBDTs | Naive target encoding leaks target into train |
| **Temporal** | Cyclical (`sin`/`cos` of hour/day), lags, rolling stats | Time series, churn, demand forecasting | Never compute rolling windows across future timestamps |
| **Missing Values** | Median/mode + missingness indicator flag | When missingness itself carries signal | Trees (XGBoost/LightGBM) handle `NaN` natively |

## Bias-Variance, Regularization & Cross-Validation

- **High Bias (Underfitting)**: Both train and validation error are high. Fix by adding informative features, increasing model capacity, or reducing regularization strength.
- **High Variance (Overfitting)**: Train error is low while validation error is high. Fix by gathering more data, pruning features, increasing regularization, or using early stopping.
- **Regularization**:
  - **L1 (Lasso)**: Adds $\lambda \sum |w_i|$, driving weak weights to exact zero (sparse feature selection).
  - **L2 (Ridge)**: Adds $\lambda \sum w_i^2$, shrinking correlated weights smoothly toward zero.
  - **ElasticNet**: Combines L1 + L2 for correlated high-dimensional features.
- **Cross-Validation Strategies**:
  - `StratifiedKFold`: Preserves class proportions for imbalanced classification.
  - `GroupKFold`: Keeps all rows from the same user/session/entity in one fold to prevent leakage.
  - `TimeSeriesSplit`: Expanding or rolling forward-only windows; never shuffle time series.

```python
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.model_selection import StratifiedKFold, cross_validate
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression

num_cols = ["age", "tenure_months", "monthly_spend"]
cat_cols = ["plan_tier", "region"]

preprocessor = ColumnTransformer([
    ("num", Pipeline([
        ("impute", SimpleImputer(strategy="median")),
        ("scale", StandardScaler()),
    ]), num_cols),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat_cols),
])

clf = Pipeline([
    ("prep", preprocessor),
    ("model", LogisticRegression(C=1.0, class_weight="balanced", max_iter=1000)),
])

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
scores = cross_validate(clf, X, y, cv=cv, scoring=["roc_auc", "average_precision"])
```

## Evaluation Metrics Selection

| Problem Type | Metric | Interpretation & Best Use Case |
|---|---|---|
| **Binary Classification (balanced)** | Accuracy, ROC-AUC | Threshold-independent ranking quality across FPR/TPR |
| **Binary Classification (imbalanced)** | PR-AUC (Average Precision), F1, Recall@K | Focuses on minority positive class without inflated TN |
| **Probability Calibration** | Log Loss (Cross-Entropy), Brier Score | Penalizes overconfident wrong predictions; vital for risk scoring |
| **Regression (outlier-sensitive)** | RMSE | Penalizes large errors quadratically; same units as target |
| **Regression (outlier-robust)** | MAE, Huber Loss, MAPE | Linear penalty; MAPE fails when `y == 0` |
| **Ranking / Retrieval** | NDCG@K, MRR, Recall@K | Order-sensitive relevance for search and recommendations |

## Tree Ensembles: Random Forest vs XGBoost vs LightGBM

| Dimension | Random Forest | XGBoost | LightGBM |
|---|---|---|---|
| **Ensemble Method** | Bagging (parallel trees) | Gradient boosting (sequential) | Gradient boosting (leaf-wise) |
| **Primary Strength** | Low tuning sensitivity, variance reduction | High tabular accuracy, strong regularization | Fast training on large datasets, low memory |
| **Tree Growth** | Full depth / max_depth | Level-wise (`depthwise`) by default | Leaf-wise (`num_leaves`) |
| **Native Categoricals** | Requires encoding (scikit-learn) | Supported (`enable_categorical=True`) | Native optimal split on categories |
| **Overfitting Risk** | Low (more trees rarely overfit) | Moderate; tune `max_depth`, `subsample`, `eta` | Higher on small data; constrain `num_leaves` & `min_child_samples` |

## Best Practices & Common Pitfalls

- **Best Practice**: Wrap every preprocessing step inside a `Pipeline` or `ColumnTransformer` before calling `cross_validate` or hyperparameter tuning.
- **Best Practice**: Always establish a simple baseline (`DummyClassifier`, linear/logistic regression) before adopting GBDTs or neural models.
- **Pitfall — Data Leakage**: Fitting scalers, imputers, PCA, or target encoders on the full dataset before splitting inflates offline metrics and fails in production.
- **Pitfall — Threshold Blindness**: Default `0.5` probability cutoffs are rarely optimal for imbalanced problems; tune the decision threshold against business cost on validation predictions.
- **Pitfall — Training-Serving Skew**: Computing features differently in offline Python notebooks versus online Java/Go services silently degrades accuracy; share transformation logic or use a feature store.

## Cross-References

- [Deep Learning, Transformers & MLOps](./deep-learning-transformers-mlops.md)
- [Python Language Guide](../01-programming-languages/python.md)
- [Data Ingestion, Streaming & Processing](../07-data-ecosystem/ingestion-streaming-processing.md)
