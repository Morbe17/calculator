import { useState } from "react";

import "./App.css";

function App() {
  const [totalSavings, setTotalSavings] = useState(0);
  const [millionaireAge, setMillionaireAge] = useState(0);
  const [requiredContribution, setRequiredContribution] = useState(0);
  const [savingsData, setSavingsData] = useState([]);

  const [currentAge, setCurrentAge] = useState(63);
  const [targetAge, setTargetAge] = useState(65);
  const [currentInvestment, setCurrentInvestment] = useState(500000);
  const [monthlyContribution, setMonthlyContribution] = useState(2000);
  const [rateOfReturn, setRateOfReturn] = useState(7);
  const [inflationRate, setInflationRate] = useState(3.22); // ./utils/calculations.ts

  /**
   * Calculate total savings at target age
   * @param currentAge Current age of the user
   * @param targetAge Target retirement age
   * @param currentInvestment Current investment amount
   * @param monthlyContribution Monthly contribution amount
   * @param rateOfReturn Annual rate of return (percentage)
   * @param inflationRate Annual inflation rate (percentage)
   * @returns Total savings at target age
   */
  function calculateTotalSavings(
    currentAge,
    targetAge,
    currentInvestment,
    monthlyContribution,
    rateOfReturn,
    inflationRate
  ) {
    // Years until target age
    var years = targetAge - currentAge;
    var annualRate = rateOfReturn / 100;
    var total = currentInvestment;
    // Calculate for each year
    for (var year = 0; year < years; year += 1) {
      // Apply annual interest to current balance
      total *= 1 + annualRate;
      // Add monthly contributions with compound interest
      for (var month = 1; month <= 12; month += 1) {
        var monthsRemaining = 12 - month + 1;
        total +=
          monthlyContribution * Math.pow(1 + annualRate, monthsRemaining / 12);
      }
    }
    return Math.round(total);
  }
  /**
   * Calculate at what age the user will reach $1 million
   * @param currentAge Current age of the user
   * @param currentInvestment Current investment amount
   * @param monthlyContribution Monthly contribution amount
   * @param rateOfReturn Annual rate of return (percentage)
   * @returns Age when the user will reach $1 million
   */
  function calculateMillionaireAge(
    currentAge,
    currentInvestment,
    monthlyContribution,
    rateOfReturn
  ) {
    var annualRate = rateOfReturn / 100;
    var currentAmount = currentInvestment;
    var age = currentAge;
    var startAge = currentAge;
    // Calculate until we reach $1 million or 100 years (to prevent infinite loops)
    while (currentAmount < 1000000 && age < startAge + 100) {
      age += 1;
      // Apply annual interest to current balance
      currentAmount *= 1 + annualRate;
      // Add monthly contributions with compound interest
      for (var month = 1; month <= 12; month += 1) {
        var monthsRemaining = 12 - month + 1;
        currentAmount +=
          monthlyContribution * Math.pow(1 + annualRate, monthsRemaining / 12);
        // If we've reached $1 million during the year, we can stop
        if (currentAmount >= 1000000) {
          break;
        }
      }
    }
    // Return the age when the user will reach $1 million
    // If we're already over $1 million, return the current age
    return currentAmount >= 1000000 ? age : age - 1;
  }
  /**
   * Calculate the monthly contribution needed to reach $1 million by target age
   * @param currentAge Current age of the user
   * @param targetAge Target retirement age
   * @param currentInvestment Current investment amount
   * @param targetAmount Target amount to reach (default: $1 million)
   * @param rateOfReturn Annual rate of return (percentage)
   * @returns Required monthly contribution
   */
  function calculateRequiredContribution(
    currentAge,
    targetAge,
    currentInvestment,
    targetAmount,
    rateOfReturn
  ) {
    var years = targetAge - currentAge;
    var annualRate = rateOfReturn / 100;
    var initialInvestment = currentInvestment;
    // Default target amount is $1 million if not specified
    var finalTargetAmount =
      targetAmount !== null && targetAmount !== void 0 ? targetAmount : 1000000;
    // Calculate k (sum of monthly compound factors)
    var k = 0;
    for (var month = 1; month <= 12; month += 1) {
      k += Math.pow(1 + annualRate, month / 12);
    }
    // Calculate denominator
    var denominator = 0;
    for (var i = 0; i < years; i += 1) {
      denominator += Math.pow(1 + annualRate, i);
    }
    denominator *= k;
    // Calculate monthly contribution
    var exactMonthlyContribution =
      (finalTargetAmount -
        initialInvestment * Math.pow(1 + annualRate, years)) /
      denominator;
    // Round up slightly to ensure we reach at least the target amount
    // Add a small buffer (0.5) to ensure rounding up
    return Math.max(0, Math.ceil(exactMonthlyContribution + 0.5));
  }
  /**
   * Calculate savings data for each age in the range
   * @param formData Form data containing all calculation parameters
   * @returns Array of savings data points for each age
   */
  function calculateSavingsData(formData) {
    var data = [];
    var annualRate = formData.rateOfReturn / 100;
    var annualInflationRate = formData.inflationRate / 100;
    var currentSavings = formData.currentInvestment;
    var startAge = formData.currentAge;
    data.push({
      age: startAge,
      savings: currentSavings,
      savingsAfterInflation: currentSavings,
    });
	console.log(formData);
    // Calculate for each age in the range
    for (var age = startAge + 1; age <= formData.targetAge; age += 1) {
      // Apply annual interest to current balance
      currentSavings *= 1 + annualRate;
      // Add monthly contributions with compound interest
      for (var month = 1; month <= 12; month += 1) {
        var monthsRemaining = 12 - month + 1;
        currentSavings +=
          formData.monthlyContribution *
          Math.pow(1 + annualRate, monthsRemaining / 12);
      }
      // Calculate inflation-adjusted value
      var yearsSinceStart = age - startAge;
      var savingsAfterInflation =
        currentSavings / Math.pow(1 + annualInflationRate, yearsSinceStart);
      data.push({
        age: age,
        savings: Math.round(currentSavings),
        savingsAfterInflation: Math.round(savingsAfterInflation),
      });
    }
    return data;
  }
  function handleSubmit(e) {
    e.preventDefault();
    const totalSavings = calculateTotalSavings(
      currentAge,
      targetAge,
      currentInvestment,
      monthlyContribution,
      rateOfReturn,
      inflationRate
    );
    setTotalSavings(totalSavings);
    const millionaireAge = calculateMillionaireAge(
      currentAge,
      currentInvestment,
      monthlyContribution,
      rateOfReturn
    );
    setMillionaireAge(millionaireAge);
    const requiredContribution = calculateRequiredContribution(
      currentAge,
      targetAge,
      currentInvestment,
      1000000,
      rateOfReturn
    );
    setRequiredContribution(requiredContribution);
    const savingsData = calculateSavingsData({
      currentAge,
      targetAge,
      currentInvestment,
      monthlyContribution,
      rateOfReturn,
      inflationRate,
    });

    console.log(savingsData);
    setSavingsData(savingsData);
  }

  const handleSetCurrentAge = (e) => {
    setCurrentAge(Number(e.target.value));
  };

  const handleSetTargetAge = (e) => {
    setTargetAge(Number(e.target.value));
  };

  const handleSetCurrentInvestment = (e) => {
    setCurrentInvestment(Number(e.target.value));
  };

  const handleSetMonthlyContribution = (e) => {
    setMonthlyContribution(Number(e.target.value));
  };

  const handleSetRateOfReturn = (e) => {
    setRateOfReturn(Number(e.target.value));
  };

  const handleSetInflationRate = (e) => {
    setInflationRate(Number(e.target.value));
  };
  return (
    <div className="app-container">
      <h1>Millionaire savings plan:</h1>
      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <div className="label-with-info">
            <label htmlFor="currentAge">Your age</label>
          </div>
          <input
            type="number"
            id="currentAge"
            value={currentAge}
            onChange={handleSetCurrentAge}
          />
        </div>
        <div className="form-group">
          <div className="label-with-info">
            <label htmlFor="targetAge">Millionaire target age</label>
          </div>
          <input
            type="number"
            id="targetAge"
            value={targetAge}
            onChange={handleSetTargetAge}
          />
        </div>
        <div className="form-group">
          <div className="label-with-info">
            <label htmlFor="currentInvestment">
              How much do you currently have invested?
            </label>
          </div>
          <div className="input-with-prefix">
            <span className="input-prefix">$</span>
            <input
              type="number"
              id="currentInvestment"
              value={currentInvestment}
              onChange={handleSetCurrentInvestment}
            />
          </div>
        </div>
        <div className="form-group">
          <div className="label-with-info">
            <label htmlFor="monthlyContribution">Savings per month</label>
          </div>
          <div className="input-with-prefix">
            <span className="input-prefix">$</span>
            <input
              type="number"
              id="monthlyContribution"
              value={monthlyContribution}
              onChange={handleSetMonthlyContribution}
            />
          </div>
        </div>
        <div className="form-group">
          <div className="label-with-info">
            <label htmlFor="rateOfReturn">Rate of Return</label>
          </div>
          <div className="input-with-suffix">
            <input
              type="number"
              id="rateOfReturn"
              value={rateOfReturn}
              onChange={handleSetRateOfReturn}
            />
            <span className="input-suffix">%</span>
          </div>
        </div>

        <div className="form-group">
          <div className="label-with-info">
            <label htmlFor="inflationRate">Inflation Rate</label>
          </div>
          <div className="input-with-suffix">
            <input
              type="number"
              id="inflationRate"
              value={inflationRate}
              onChange={handleSetInflationRate}
            />
            <span className="input-suffix">%</span>
          </div>
        </div>

        <button type="submit" className="button">
          Calculate
        </button>
      </form>

      {totalSavings > 0 && (
        <div className="results-section">
          <h2>Results</h2>

          <div className="result-cards">
            <div className="result-card">
              <h3>Total Savings at Age {targetAge}</h3>
              <p className="result-value">${totalSavings.toLocaleString()}</p>
            </div>

            <div className="result-card">
              <h3>Millionaire Age</h3>
              <p className="result-value">Age {millionaireAge}</p>
            </div>

            <div className="result-card">
              <h3>Required Monthly Contribution</h3>
              <p className="result-value">
                ${requiredContribution.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="savings-table-container">
            <h3>Savings Projection by Age</h3>
            <table className="savings-table">
              <thead>
                <tr>
                  <th>Age</th>
                  <th>Total Savings</th>
                  <th>Inflation-Adjusted Value</th>
                </tr>
              </thead>
              <tbody>
                {savingsData.map((data) => (
                  <tr key={data.age}>
                    <td>{data.age}</td>
                    <td>${data.savings.toLocaleString()}</td>
                    <td>${data.savingsAfterInflation.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
