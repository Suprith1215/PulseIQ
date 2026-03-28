#!/usr/bin/env python
import sys
from advanced_health_intelligence_and_risk_prediction_system.crew import AdvancedHealthIntelligenceAndRiskPredictionSystemCrew

# This main file is intended to be a way for your to run your
# crew locally, so refrain from adding unnecessary logic into this file.
# Replace with inputs you want to test with, it will automatically
# interpolate any tasks and agents information

def run():
    """
    Run the crew.
    """
    inputs = {
        'age': 'sample_value',
        'height': 'sample_value',
        'weight': 'sample_value',
        'sleep_duration': 'sample_value',
        'activity_level': 'sample_value',
        'stress_level': 'sample_value',
        'heart_rate': 'sample_value',
        'blood_pressure': 'sample_value'
    }
    AdvancedHealthIntelligenceAndRiskPredictionSystemCrew().crew().kickoff(inputs=inputs)


def train():
    """
    Train the crew for a given number of iterations.
    """
    inputs = {
        'age': 'sample_value',
        'height': 'sample_value',
        'weight': 'sample_value',
        'sleep_duration': 'sample_value',
        'activity_level': 'sample_value',
        'stress_level': 'sample_value',
        'heart_rate': 'sample_value',
        'blood_pressure': 'sample_value'
    }
    try:
        AdvancedHealthIntelligenceAndRiskPredictionSystemCrew().crew().train(n_iterations=int(sys.argv[1]), filename=sys.argv[2], inputs=inputs)

    except Exception as e:
        raise Exception(f"An error occurred while training the crew: {e}")

def replay():
    """
    Replay the crew execution from a specific task.
    """
    try:
        AdvancedHealthIntelligenceAndRiskPredictionSystemCrew().crew().replay(task_id=sys.argv[1])

    except Exception as e:
        raise Exception(f"An error occurred while replaying the crew: {e}")

def test():
    """
    Test the crew execution and returns the results.
    """
    inputs = {
        'age': 'sample_value',
        'height': 'sample_value',
        'weight': 'sample_value',
        'sleep_duration': 'sample_value',
        'activity_level': 'sample_value',
        'stress_level': 'sample_value',
        'heart_rate': 'sample_value',
        'blood_pressure': 'sample_value'
    }
    try:
        AdvancedHealthIntelligenceAndRiskPredictionSystemCrew().crew().test(n_iterations=int(sys.argv[1]), openai_model_name=sys.argv[2], inputs=inputs)

    except Exception as e:
        raise Exception(f"An error occurred while testing the crew: {e}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: main.py <command> [<args>]")
        sys.exit(1)

    command = sys.argv[1]
    if command == "run":
        run()
    elif command == "train":
        train()
    elif command == "replay":
        replay()
    elif command == "test":
        test()
    else:
        print(f"Unknown command: {command}")
        sys.exit(1)
