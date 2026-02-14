"""
Behavior Vector Model
Manages user behavioral characteristics and embeddings
"""

import numpy as np
from typing import Dict, List
from dataclasses import dataclass, asdict


@dataclass
class BehaviorVector:
    """
    Represents a user's behavioral characteristics as a multi-dimensional vector
    
    Dimensions:
    - consistency: Ability to maintain habits and routines (0-1)
    - risk_taking: Propensity for risk (0-1)
    - learning: Rate of skill acquisition and adaptation (0-1)
    - social: Social engagement and relationship building (0-1)
    - financial: Financial management and planning (0-1)
    - health: Health consciousness and wellness habits (0-1)
    """
    consistency: float = 0.5
    risk_taking: float = 0.5
    learning: float = 0.5
    social: float = 0.5
    financial: float = 0.5
    health: float = 0.5
    
    def __post_init__(self):
        # Ensure all values are between 0 and 1
        for field in self.__dataclass_fields__:
            value = getattr(self, field)
            setattr(self, field, max(0.0, min(1.0, float(value))))
    
    def to_array(self) -> np.ndarray:
        """Convert to numpy array for ML operations"""
        return np.array([
            self.consistency,
            self.risk_taking,
            self.learning,
            self.social,
            self.financial,
            self.health
        ])
    
    def to_dict(self) -> Dict[str, float]:
        """Convert to dictionary"""
        return asdict(self)
    
    def distance(self, other: 'BehaviorVector') -> float:
        """
        Calculate Euclidean distance to another behavior vector
        Used for similarity comparisons
        """
        return np.linalg.norm(self.to_array() - other.to_array())
    
    def similarity(self, other: 'BehaviorVector') -> float:
        """
        Calculate cosine similarity to another behavior vector
        Returns value between 0 and 1
        """
        a = self.to_array()
        b = other.to_array()
        return np.dot(a, b) / (np.linalg.norm(a) * np.linalg.norm(b))
    
    def update_from_habits(self, habits: List[Dict]) -> 'BehaviorVector':
        """
        Update vector based on habit tracking data
        """
        if not habits:
            return self
        
        # Category to dimension mapping
        category_map = {
            "health": "health",
            "productivity": "consistency",
            "learning": "learning",
            "finance": "financial",
            "social": "social",
        }
        
        # Calculate improvements per category
        improvements = {dim: [] for dim in self.__dataclass_fields__}
        
        for habit in habits:
            category = habit.get("category", "other")
            dimension = category_map.get(category)
            
            if dimension:
                streak = habit.get("streak", 0)
                completion_rate = len(habit.get("completed_dates", [])) / 30  # Last 30 days
                
                score = min(1.0, (streak / 30) * 0.5 + completion_rate * 0.5)
                improvements[dimension].append(score)
        
        # Update dimensions with new averages
        for dimension, scores in improvements.items():
            if scores:
                current = getattr(self, dimension)
                new_value = (current * 0.7) + (np.mean(scores) * 0.3)  # Weighted update
                setattr(self, dimension, round(new_value, 3))
        
        return self
    
    def update_from_decisions(self, decisions: List[Dict]) -> 'BehaviorVector':
        """
        Update vector based on decision outcomes
        """
        if not decisions:
            return self
        
        risk_outcomes = []
        for decision in decisions:
            if decision.get("actual_outcome"):
                risk_level = decision.get("parameters", {}).get("risk_tolerance", 50) / 100
                success = 1 if decision["actual_outcome"].get("success") else 0
                risk_outcomes.append((risk_level, success))
        
        if risk_outcomes:
            # Update risk_taking based on successful risks
            successful_risks = [r for r, s in risk_outcomes if s == 1 and r > 0.5]
            if successful_risks:
                current_risk = getattr(self, "risk_taking")
                new_risk = current_risk * 0.8 + np.mean(successful_risks) * 0.2
                setattr(self, "risk_taking", round(new_risk, 3))
        
        return self


class BehaviorVectorManager:
    """
    Manages behavior vectors for multiple users
    In production, this would interface with a database
    """
    
    def __init__(self):
        self.vectors = {}  # user_id -> BehaviorVector
    
    def get_vector(self, user_id: str) -> BehaviorVector:
        """Retrieve or create default vector for user"""
        if user_id not in self.vectors:
            self.vectors[user_id] = BehaviorVector()
        return self.vectors[user_id]
    
    def update_vector(self, user_id: str, updates: Dict[str, float]) -> BehaviorVector:
        """Update specific dimensions of user's behavior vector"""
        vector = self.get_vector(user_id)
        
        for key, value in updates.items():
            if hasattr(vector, key):
                setattr(vector, key, value)
        
        return vector
    
    def find_similar_users(self, user_id: str, top_k: int = 5) -> List[str]:
        """
        Find users with similar behavior patterns
        Returns list of user IDs sorted by similarity
        """
        target = self.get_vector(user_id)
        similarities = []
        
        for uid, vector in self.vectors.items():
            if uid != user_id:
                sim = target.similarity(vector)
                similarities.append((uid, sim))
        
        # Sort by similarity descending
        similarities.sort(key=lambda x: x[1], reverse=True)
        return [uid for uid, _ in similarities[:top_k]]