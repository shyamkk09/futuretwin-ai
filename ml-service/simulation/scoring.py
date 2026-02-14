"""
Behavioral Scoring Engine
Calculates behavioral scores and risk tolerance metrics
"""

import numpy as np
from typing import Dict, List


class BehavioralScorer:
    """
    Calculates behavioral scores based on user habits and decision history
    """
    
    def __init__(self):
        self.weights = {
            "consistency": 0.25,
            "risk_management": 0.20,
            "learning_adaptability": 0.20,
            "social_intelligence": 0.15,
            "financial_literacy": 0.20
        }
    
    def calculate_consistency(self, habits: List[Dict]) -> float:
        """
        Calculate consistency score based on habit tracking data
        
        Args:
            habits: List of habit objects with completion data
            
        Returns:
            Consistency score 0-100
        """
        if not habits:
            return 50.0  # Neutral default
        
        scores = []
        for habit in habits:
            if not habit.get("completed_dates"):
                continue
            
            # Calculate completion rate
            days_since_created = (habit.get("created_at", 0) - 0) / 86400  # Simplified
            completion_rate = len(habit["completed_dates"]) / max(days_since_created, 1)
            
            # Factor in streak
            streak_bonus = min(habit.get("streak", 0) * 2, 20)  # Max 20 point bonus
            
            score = (completion_rate * 80) + streak_bonus
            scores.append(min(100, score))
        
        return np.mean(scores) if scores else 50.0
    
    def calculate_risk_profile(self, decisions: List[Dict]) -> float:
        """
        Calculate risk management score based on past decisions
        
        Args:
            decisions: List of past decisions with outcomes
            
        Returns:
            Risk management score 0-100
        """
        if not decisions:
            return 50.0
        
        successful_risks = 0
        total_risks = 0
        
        for decision in decisions:
            if decision.get("actual_outcome"):
                risk_level = decision.get("parameters", {}).get("risk_tolerance", 50)
                success = decision["actual_outcome"].get("success", False)
                
                if risk_level > 60:  # High risk decision
                    total_risks += 1
                    if success:
                        successful_risks += 1
        
        if total_risks == 0:
            return 60.0  # Default for risk-avoidant users
        
        return (successful_risks / total_risks) * 100
    
    def calculate_learning_rate(self, behavior_vector: Dict[str, float]) -> float:
        """
        Calculate learning adaptability score
        
        Args:
            behavior_vector: User's behavioral characteristics
            
        Returns:
            Learning score 0-100
        """
        base_learning = behavior_vector.get("learning", 0.5)
        consistency = behavior_vector.get("consistency", 0.5)
        
        # Learning is enhanced by consistency
        score = (base_learning * 0.7 + consistency * 0.3) * 100
        return min(100, score)
    
    def calculate_risk_tolerance(
        self, 
        behavior_vector: Dict[str, float], 
        stated_tolerance: float
    ) -> Dict:
        """
        Calculate comprehensive risk tolerance score
        
        Combines stated preference with observed behavior
        """
        observed_risk = behavior_vector.get("risk_taking", 0.5) * 100
        
        # Weighted combination (60% observed, 40% stated)
        combined_score = (observed_risk * 0.6) + (stated_tolerance * 0.4)
        
        # Classify into categories
        if combined_score < 20:
            category = "very-low"
        elif combined_score < 40:
            category = "low"
        elif combined_score < 60:
            category = "medium"
        elif combined_score < 80:
            category = "high"
        else:
            category = "very-high"
        
        return {
            "score": round(combined_score, 1),
            "category": category,
            "observed": round(observed_risk, 1),
            "stated": stated_tolerance
        }
    
    def aggregate_score(
        self,
        consistency: float,
        risk_score: float,
        learning_score: float,
        behavior_vector: Dict[str, float]
    ) -> float:
        """
        Aggregate individual dimension scores into overall behavioral score
        """
        # Additional dimensions from behavior vector
        social_score = behavior_vector.get("social", 0.5) * 100
        financial_score = behavior_vector.get("financial", 0.5) * 100
        
        weighted_sum = (
            consistency * self.weights["consistency"] +
            risk_score * self.weights["risk_management"] +
            learning_score * self.weights["learning_adaptability"] +
            social_score * self.weights["social_intelligence"] +
            financial_score * self.weights["financial_literacy"]
        )
        
        return round(weighted_sum, 1)
    
    def generate_recommendations(
        self, 
        behavior_vector: Dict[str, float], 
        overall_score: float
    ) -> List[str]:
        """
        Generate personalized recommendations based on scores
        """
        recommendations = []
        
        if behavior_vector.get("consistency", 0.5) < 0.4:
            recommendations.append(
                "Focus on building consistent daily habits to improve prediction accuracy"
            )
        
        if behavior_vector.get("risk_taking", 0.5) > 0.8:
            recommendations.append(
                "Consider diversifying decisions to balance high-risk tendencies"
            )
        
        if behavior_vector.get("learning", 0.5) < 0.4:
            recommendations.append(
                "Engage in continuous learning to improve adaptability scores"
            )
        
        if overall_score < 60:
            recommendations.append(
                "Regular habit tracking will help improve your behavioral model"
            )
        
        if not recommendations:
            recommendations.append(
                "Your behavioral profile is well-balanced. Continue current practices."
            )
        
        return recommendations