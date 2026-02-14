"""
Monte Carlo Simulation Engine
Implements probabilistic modeling for future outcome prediction
"""

import numpy as np
from typing import Dict, List, Tuple
from dataclasses import dataclass


@dataclass
class SimulationConfig:
    """Configuration for Monte Carlo simulation"""
    n_simulations: int = 1000
    confidence_level: float = 0.95
    random_seed: int = 42


class MonteCarloSimulator:
    """
    Monte Carlo simulation engine for decision outcome prediction
    
    Runs multiple randomized simulations to generate probability distributions
    of future outcomes based on current behavioral patterns and decision parameters.
    """
    
    def __init__(self, config: SimulationConfig = None):
        self.config = config or SimulationConfig()
        np.random.seed(self.config.random_seed)
    
    def simulate(
        self,
        decision_type: str,
        scenario: str,
        parameters: Dict,
        behavior_vector: Dict[str, float],
        n_simulations: int = None
    ) -> Dict:
        """
        Run Monte Carlo simulation for a decision scenario
        
        Args:
            decision_type: Type of decision (career, financial, etc.)
            scenario: Description of the scenario
            parameters: Simulation parameters (timeframe, risk, investment)
            behavior_vector: User's behavioral characteristics
            n_simulations: Number of simulation runs (default: 1000)
            
        Returns:
            Dictionary containing simulation results and statistics
        """
        n_sims = n_simulations or self.config.n_simulations
        timeframe = parameters.get("timeframe", 12)
        risk_tolerance = parameters.get("risk_tolerance", 50) / 100
        investment = parameters.get("investment", 5000)
        
        # Generate simulation outcomes
        outcomes = self._generate_outcomes(
            n_sims, 
            timeframe, 
            risk_tolerance, 
            investment,
            behavior_vector,
            decision_type
        )
        
        # Calculate statistics
        success_probability = self._calculate_success_probability(outcomes)
        projected_income = np.median(outcomes["financial"])
        projected_stress = np.median(outcomes["stress"])
        regret_score = self._calculate_regret_score(outcomes, behavior_vector)
        
        # Calculate confidence intervals
        confidence_interval = self._calculate_confidence_interval(outcomes["financial"])
        
        return {
            "success_probability": round(success_probability * 100, 2),
            "projected_income": round(projected_income, 2),
            "projected_stress": round(projected_stress, 2),
            "regret_score": round(regret_score, 1),
            "confidence_interval": {
                "lower": round(confidence_interval[0], 2),
                "upper": round(confidence_interval[1], 2)
            },
            "monte_carlo_runs": n_sims,
            "outcome_distribution": {
                "percentiles": {
                    "10": round(np.percentile(outcomes["financial"], 10), 2),
                    "25": round(np.percentile(outcomes["financial"], 25), 2),
                    "50": round(np.percentile(outcomes["financial"], 50), 2),
                    "75": round(np.percentile(outcomes["financial"], 75), 2),
                    "90": round(np.percentile(outcomes["financial"], 90), 2),
                }
            }
        }
    
    def _generate_outcomes(
        self,
        n_sims: int,
        timeframe: int,
        risk_tolerance: float,
        investment: float,
        behavior_vector: Dict[str, float],
        decision_type: str
    ) -> Dict[str, np.ndarray]:
        """
        Generate randomized outcomes for each simulation run
        
        Models multiple dimensions: financial, stress, satisfaction, time
        """
        # Base parameters influenced by behavior vector
        consistency_factor = behavior_vector.get("consistency", 0.5)
        risk_factor = behavior_vector.get("risk_taking", 0.5)
        learning_factor = behavior_vector.get("learning", 0.5)
        
        # Decision type multipliers
        type_multipliers = {
            "career": {"financial": 1.2, "stress": 1.1, "satisfaction": 1.0},
            "financial": {"financial": 1.5, "stress": 0.9, "satisfaction": 0.8},
            "relocation": {"financial": 0.9, "stress": 1.3, "satisfaction": 1.1},
            "relationship": {"financial": 0.8, "stress": 1.0, "satisfaction": 1.4},
            "education": {"financial": 0.7, "stress": 1.2, "satisfaction": 1.2},
            "other": {"financial": 1.0, "stress": 1.0, "satisfaction": 1.0},
        }
        
        multipliers = type_multipliers.get(decision_type, type_multipliers["other"])
        
        # Generate random variations
        # Financial outcome: influenced by consistency, learning, and risk
        base_return = 0.02 + (learning_factor * 0.03)  # 2-5% monthly base return
        volatility = 0.05 + (risk_tolerance * 0.15)  # Higher risk = higher volatility
        
        monthly_returns = np.random.normal(
            base_return * multipliers["financial"], 
            volatility, 
            (n_sims, timeframe)
        )
        
        # Calculate cumulative financial outcome
        financial_outcomes = investment * np.prod(1 + monthly_returns, axis=1)
        
        # Stress levels: inverse to consistency, proportional to risk
        base_stress = 0.3 + (risk_tolerance * 0.4) - (consistency_factor * 0.2)
        stress_outcomes = np.clip(
            np.random.normal(
                base_stress * multipliers["stress"], 
                0.15, 
                n_sims
            ), 
            0, 
            1
        )
        
        # Satisfaction: influenced by alignment with risk tolerance
        risk_alignment = 1 - abs(risk_factor - risk_tolerance)
        satisfaction_outcomes = np.clip(
            np.random.normal(
                (0.5 + risk_alignment * 0.4) * multipliers["satisfaction"], 
                0.2, 
                n_sims
            ), 
            0, 
            1
        )
        
        return {
            "financial": financial_outcomes,
            "stress": stress_outcomes,
            "satisfaction": satisfaction_outcomes,
            "monthly_returns": monthly_returns
        }
    
    def _calculate_success_probability(self, outcomes: Dict[str, np.ndarray]) -> float:
        """
        Calculate probability of successful outcome
        
        Success defined as: positive financial return AND stress < 0.7 AND satisfaction > 0.5
        """
        financial_success = outcomes["financial"] > outcomes["financial"][0] * 0.9  # At least preserve 90% value
        stress_success = outcomes["stress"] < 0.7
        satisfaction_success = outcomes["satisfaction"] > 0.5
        
        overall_success = financial_success & stress_success & satisfaction_success
        return np.mean(overall_success)
    
    def _calculate_regret_score(
        self, 
        outcomes: Dict[str, np.ndarray], 
        behavior_vector: Dict[str, float]
    ) -> float:
        """
        Calculate potential regret score (0-10, lower is better)
        
        Based on opportunity cost and alignment with values
        """
        financial_regret = np.std(outcomes["financial"]) / np.mean(outcomes["financial"])
        satisfaction_regret = 1 - np.mean(outcomes["satisfaction"])
        
        # Weight by user's risk tolerance (risk-averse users regret volatility more)
        risk_weight = 1 - behavior_vector.get("risk_taking", 0.5)
        
        regret = (financial_regret * risk_weight + satisfaction_regret) * 5
        return min(10, max(0, regret))
    
    def _calculate_confidence_interval(
        self, 
        data: np.ndarray, 
        confidence: float = None
    ) -> Tuple[float, float]:
        """
        Calculate confidence interval for financial outcomes
        """
        conf = confidence or self.config.confidence_level
        alpha = 1 - conf
        
        lower_percentile = (alpha / 2) * 100
        upper_percentile = (1 - alpha / 2) * 100
        
        return (
            np.percentile(data, lower_percentile),
            np.percentile(data, upper_percentile)
        )
    
    def get_simulation_trajectory(
        self,
        parameters: Dict,
        behavior_vector: Dict[str, float],
        n_paths: int = 100
    ) -> List[Dict]:
        """
        Generate sample trajectories for visualization
        Returns monthly projections for charting
        """
        timeframe = parameters.get("timeframe", 12)
        investment = parameters.get("investment", 5000)
        
        outcomes = self._generate_outcomes(
            n_paths, 
            timeframe, 
            parameters.get("risk_tolerance", 50) / 100,
            investment,
            behavior_vector,
            parameters.get("decision_type", "other")
        )
        
        # Calculate percentiles for each month
        monthly_values = investment * np.cumprod(1 + outcomes["monthly_returns"], axis=1)
        
        trajectory = []
        for month in range(timeframe):
            trajectory.append({
                "month": month + 1,
                "mean": float(np.mean(monthly_values[:, month])),
                "median": float(np.median(monthly_values[:, month])),
                "lower_95": float(np.percentile(monthly_values[:, month], 2.5)),
                "upper_95": float(np.percentile(monthly_values[:, month], 97.5)),
                "lower_75": float(np.percentile(monthly_values[:, month], 12.5)),
                "upper_75": float(np.percentile(monthly_values[:, month], 87.5)),
            })
        
        return trajectory