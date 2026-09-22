const Papa = require('papaparse');

class PandasAnalyzer {
  static analyzeCsv(csvText) {
    const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true });
    const rows = parsed.data;
    const num_rows = rows.length;
    
    if (num_rows === 0) throw new Error("CSV file is empty");
    
    const headers = parsed.meta.fields || [];
    const num_cols = headers.length;
    
    let num_numerical = 0;
    let num_categorical = 0;
    let total_missing = 0;
    
    // Basic heuristic: check up to first 100 rows
    headers.forEach(header => {
      let isNumeric = true;
      for (let i = 0; i < Math.min(num_rows, 100); i++) {
        const val = rows[i][header];
        if (val === "" || val === null || val === undefined) {
          total_missing++;
          continue;
        }
        if (isNaN(Number(val))) {
          isNumeric = false;
        }
      }
      if (isNumeric) {
        num_numerical++;
      } else {
        num_categorical++;
      }
    });

    const total_cells = num_rows * num_cols;
    const missing_ratio = total_cells > 0 ? total_missing / total_cells : 0;
    
    // Target inference
    const target_col = headers[headers.length - 1];
    let class_imbalance = 0.0;
    let target_type = "unknown";
    
    if (target_col) {
      const classCounts = {};
      rows.forEach(row => {
        const val = row[target_col];
        classCounts[val] = (classCounts[val] || 0) + 1;
      });
      
      const unique_vals = Object.keys(classCounts).length;
      if (unique_vals <= 10) {
        target_type = "classification";
        const counts = Object.values(classCounts);
        const minClass = Math.min(...counts);
        const maxClass = Math.max(...counts);
        if (maxClass > 0) {
          class_imbalance = 1.0 - (minClass / maxClass);
        }
      } else {
        target_type = "regression";
      }
    }
    
    const dimensionality_ratio = num_rows > 0 ? num_cols / num_rows : 0;

    return {
      num_rows,
      num_cols,
      num_numerical,
      num_categorical,
      missing_ratio,
      class_imbalance,
      target_type,
      dimensionality_ratio
    };
  }
}

module.exports = PandasAnalyzer;
