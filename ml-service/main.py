"""
FutureTwin AI - ML Microservice
FastAPI application for behavioral simulation and Monte Carlo analysis
"""

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
import numpy as np
from datetime import datetime

# Import simulation modules
from simulation.monte_carlo import MonteCarloSimulator
from simulation.scoring import BehavioralScorer
from simulation.explainability import ExplainabilityEngine

# Initialize FastAPI app
app = FastAPI(
    title="FutureTwin AI ML Service",
    description="Behavioral Digital Twin Simulation Engine",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize components
mc_simulator = MonteCarloSimulator()
scorer = BehavioralScorer()
explainer = ExplainabilityEngine()


# Pydantic models for request/response validation
class SimulationParameters(BaseModel):
    timeframe: int = Field(..., ge=3, le=60, description="Simulation timeframe in months")
    risk_tolerance: float = Field(..., ge=0, le=100, description="Risk tolerance 0-100")
    investment: float = Field(..., ge=0, description="Financial investment amount")
    variables: Optional[Dict] = Field(default={}, description="Additional variables")


class SimulationRequest(BaseModel):
    user_id: str
    decision_type: str
    scenario: str
    parameters: SimulationParameters
    user_behavior_vector: Optional[Dict[str, float]] = None


class SimulationResponse(BaseModel):
    success_probability: float
    projected_income: float
    projected_stress: float
    regret_score: float
    confidence_interval: Dict[str, float]
    monte_carlo_runs: int
    explainability: str
    timestamp: str


class ScoringRequest(BaseModel):
    user_id: str
    habits: List[Dict]
    decisions: List[Dict]
    behavior_vector: Dict[str, float]


class HealthResponse(BaseModel):
    status: str
    service: str
    timestamp: str


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint for service monitoring
    """
    return HealthResponse(
        status="healthy",
        service="FutureTwin ML Service",
        timestamp=datetime.utcnow().isoformat()
    )


@app.post("/simulate", response_model=SimulationResponse)
async def run_simulation(request: SimulationRequest):
    """
    Run Monte Carlo simulation for a decision scenario
    
    Performs 1000 simulations to generate probabilistic outcomes
    based on user behavior patterns and decision parameters.
    """
    try:
        # Prepare behavior vector with defaults
        behavior_vector = request.user_behavior_vector or {
            "consistency": 0.5,
            "risk_taking": 0.5,
            "learning": 0.5,
            "social": 0.5,
            "financial": 0.5,
            "health": 0.5
        }
        
        # Run Monte Carlo simulation
        simulation_results = mc_simulator.simulate(
            decision_type=request.decision_type,
            scenario=request.scenario,
            parameters=request.parameters.dict(),
            behavior_vector=behavior_vector,
            n_simulations=1000
        )
        
        # Calculate behavioral scores
        risk_score = scorer.calculate_risk_tolerance(
            behavior_vector, 
            request.parameters.risk_tolerance
        )
        
        # Generate explainability text
        explanation = explainer.generate_explanation(
            simulation_results=simulation_results,
            decision_type=request.decision_type,
            behavior_vector=behavior_vector,
            risk_score=risk_score
        )
        
        return SimulationResponse(
            success_probability=simulation_results["success_probability"],
            projected_income=simulation_results["projected_income"],
            projected_stress=simulation_results["projected_stress"],
            regret_score=simulation_results["regret_score"],
            confidence_interval=simulation_results["confidence_interval"],
            monte_carlo_runs=simulation_results["monte_carlo_runs"],
            explainability=explanation,
            timestamp=datetime.utcnow().isoformat()
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Simulation failed: {str(e)}"
        )


@app.post("/score")
async def calculate_behavioral_score(request: ScoringRequest):
    """
    Calculate comprehensive behavioral score based on user data
    """
    try:
        # Calculate individual dimension scores
        consistency_score = scorer.calculate_consistency(request.habits)
        risk_score = scorer.calculate_risk_profile(request.decisions)
        learning_score = scorer.calculate_learning_rate(request.behavior_vector)
        
        # Aggregate into overall behavioral score
        overall_score = scorer.aggregate_score(
            consistency_score,
            risk_score,
            learning_score,
            request.behavior_vector
        )
        
        return {
            "overall_score": overall_score,
            "dimensions": {
                "consistency": consistency_score,
                "risk_management": risk_score,
                "learning_adaptability": learning_score
            },
            "behavior_vector": request.behavior_vector,
            "recommendations": scorer.generate_recommendations(
                request.behavior_vector, 
                overall_score
            )
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Scoring failed: {str(e)}"
        )


@app.get("/behavior/vector/{user_id}")
async def get_behavior_vector(user_id: str):
    """
    Retrieve or initialize behavior vector for a user
    """
    # In production, this would fetch from database
    # For now, return default vector
    return {
        "user_id": user_id,
        "vector": {
            "consistency": 0.5,
            "risk_taking": 0.5,
            "learning": 0.5,
            "social": 0.5,
            "financial": 0.5,
            "health": 0.5
        },
        "confidence": 0.7,
        "last_updated": datetime.utcnow().isoformat()
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)