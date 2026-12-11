# Stage 2 — Combined 4 Clean Metrics

| Features | Model | Split | Accuracy | Macro F1 | Macro Recall | Issue (1) F1 | Issue (1) Recall |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| `word_1_2` | `sgd_classifier` | Val | 60.23% | 60.23% | 60.25% | 60.69% | 62.04% |
| `word_1_2` | `sgd_classifier` | Test | 62.25% | 62.01% | 62.05% | 64.99% | 67.80% |
| `word_1_2` | `logistic_regression` | Val | 57.90% | 56.27% | 58.11% | 64.71% | 78.01% |
| `word_1_2` | `logistic_regression` | Test | 61.98% | 59.63% | 61.23% | 69.36% | 83.25% |
| `word_1_2_plus_char_3_5` | `sgd_classifier` | Val | 60.75% | 60.72% | 60.79% | 61.79% | 64.14% |
| `word_1_2_plus_char_3_5` | `sgd_classifier` | Test | 61.71% | 61.36% | 61.45% | 65.02% | 68.85% |
| `word_1_2_plus_char_3_5` | `logistic_regression` | Val | 59.97% | 59.22% | 60.12% | 64.77% | 74.35% |
| `word_1_2_plus_char_3_5` | `logistic_regression` | Test | 61.30% | 59.75% | 60.70% | 67.65% | 78.27% |
