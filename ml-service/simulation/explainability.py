"""
Explainability Engine
Generates human-readable explanations of simulation results
"""

from typing import Dict


class ExplainabilityEngine:
    """
    Generates natural language explanations of AI decisions and simulations
    """
    
    def __init__(self):
        self.templates = {
            "high_success": [
                "Based on your strong {strength} patterns, this decision shows {probability}% probability of positive outcome.",
                "Your behavioral profile indicates high compatibility with this type of decision.",
            ],
            "medium_success": [
                "This decision presents moderate opportunities with some risks to consider.",
                "While feasible, success depends heavily on maintaining consistent habits.",
            ],
            "low_success": [
                "Current behavioral patterns suggest caution with this decision.",
                "Consider adjusting approach or timeline to improve probability of success.",
            ]
        }
    
    def generate_explanation(
        self,
        simulation_results: Dict,
        decision_type: str,
        behavior_vector: Dict[str, float],
        risk_score: Dict
    ) -> str:
        """
        Generate human-readable explanation of simulation results
        
        Args:
            simulation_results: Results from Monte Carlo simulation
            decision_type: Type of decision being analyzed
            behavior_vector: User's behavioral characteristics
            risk_score: Calculated risk tolerance scores
            
        Returns:
            Natural language explanation string
        """
        success_prob = simulation_results["success_probability"]
        regret_score = simulation_results["regret_score"]
        
        # Determine success category
        if success_prob >= 70:
            category = "high_success"
        elif success_prob >= 40:
            category = "medium_success"
        else:
            category = "low_success"
        
        # Identify key behavioral strengths
        strengths = []
        if behavior_vector.get("consistency", 0) > 0.7:
            strengths.append("consistency")
        if behavior_vector.get("learning", 0) > 0.7:
            strengths.append("adaptability")
        if behavior_vector.get("risk_taking", 0) > 0.6:
            strengths.append("risk management")
        
        strength_str = " and ".join(strengths) if strengths else "behavioral"
        
        # Build explanation components
        components = []
        
        # Opening statement based on success probability
        if success_prob >= 80:
            components.append(
                f"Excellent alignment detected. With a {success_prob}% success probability, "
                f"this decision strongly matches your {strength_str} profile."
            )
        elif success_prob >= 60:
            components.append(
                f"Favorable conditions identified. The simulation indicates a {success_prob}% "
                f"chance of positive outcome, supported by your {strength_str} patterns."
            )
        elif success_prob >= 40:
            components.append(
                f"Mixed signals detected. While there is a {success_prob}% probability of success, "
                f"several variables require careful monitoring."
            )
        else:
            components.append(
                f"Caution advised. The {success_prob}% success probability suggests significant "
                f"challenges that may not align with your current behavioral patterns."
            )
        
        # Risk tolerance alignment
        risk_alignment = self._assess_risk_alignment(
            behavior_vector, 
            risk_score, 
            decision_type
        )
        components.append(risk_alignment)
        
        # Regret analysis
        if regret_score < 3:
            components.append(
                "Low regret probability indicates this aligns well with your long-term values."
            )
        elif regret_score < 6:
            components.append(
                "Moderate regret potential suggests weighing alternatives carefully."
            )
        else:
            components.append(
                "High regret score indicates potential misalignment with core preferences."
            )
        
        # Specific decision type insights
        type_insight = self._get_decision_insight(decision_type, simulation_results)
        components.append(type_insight)
        
        # Actionable recommendation
        recommendation = self._generate_recommendation(
            success_prob, 
            behavior_vector,
            regret_score
        )
        components.append(f"Recommendation: {recommendation}")
        
        return " ".join(components)
    
    def _assess_risk_alignment(
        self, 
        behavior_vector: Dict[str, float], 
        risk_score: Dict,
        decision_type: str
    ) -> str:
        """
        Assess alignment between user's risk profile and decision
        """
        observed = risk_score["observed"]
        stated = risk_score["stated"]
        category = risk_score["category"]
        
        # Check for divergence between observed and stated
        divergence = abs(observed - stated)
        
        if divergence > 20:
            return (
                f"Note: Your stated risk preference ({stated:.0f}%) differs significantly "
                f"from observed behavior ({observed:.0f}%). Consider which better reflects "
                f"your actual comfort level."
            )
        
        type_risk_map = {
            "career": "professional growth",
            "financial": "financial returns",
            "relocation": "lifestyle changes",
            "relationship": "emotional investment",
            "education": "skill development"
        }
        
        risk_context = type_risk_map.get(decision_type, "outcomes")
        
        if category in ["high", "very-high"]:
            return (
                f"Your elevated risk tolerance aligns with high-reward {risk_context} scenarios, "
                f"but ensure you have contingency plans in place."
            )
        elif category in ["low", "very-low"]:
            return (
                f"Your conservative approach favors stability in {risk_context}. "
                f"Consider incremental steps rather than dramatic changes."
            )
        else:
            return (
                f"Your balanced risk profile supports moderate {risk_context} with "
                f"measured growth potential."
            )
    
    def _get_decision_insight(self, decision_type: str, results: Dict) -> str:
        """
        Generate decision-type specific insights
        """
        income = results.get("projected_income", 0)
        stress = results.get("projected_stress", 0)
        
        insights = {
            "career": (
                f"Projected income trajectory suggests {'strong' if income > 10000 else 'moderate'} "
                f"financial growth with {'manageable' if stress < 0.6 else 'elevated'} stress levels."
            ),
            "financial": (
                f"Investment projection indicates {'favorable' if income > 5000 else 'modest'} returns. "
                f"Risk-adjusted performance aligns with portfolio theory."
            ),
            "relocation": (
                f"Cost-of-living adjustments and opportunity costs factored into "
                f"the {results['success_probability']}% probability calculation."
            ),
            "relationship": (
                f"Emotional satisfaction metrics contribute significantly to the "
                f"overall success probability in this domain."
            ),
            "education": (
                f"Long-term ROI calculations include skill premium and network effects "
                f"over the analysis timeframe."
            )
        }
        
        return insights.get(
            decision_type, 
            "Analysis based on multi-dimensional outcome modeling."
        )
    
    def _generate_recommendation(
        self, 
        success_prob: float, 
        behavior_vector: Dict[str, float],
        regret_score: float
    ) -> str:
        """
        Generate actionable recommendation
        """
        if success_prob >= 75 and regret_score < 4:
            return (
                "Proceed with confidence. Monitor key metrics monthly and maintain "
                "current behavioral patterns for optimal results."
            )
        elif success_prob >= 50:
            return (
                "Viable option with conditions. Strengthen consistency habits and "
                "re-evaluate in 30 days with updated behavioral data."
            )
        elif behavior_vector.get("consistency", 0) < 0.5:
            return (
                "Defer decision until consistency metrics improve. Focus on habit "
                "formation to enhance prediction reliability."
            )
        else:
            return (
                "Consider alternative approaches or extended timeline. Current "
                "trajectory suggests high uncertainty relative to your profile."
            )