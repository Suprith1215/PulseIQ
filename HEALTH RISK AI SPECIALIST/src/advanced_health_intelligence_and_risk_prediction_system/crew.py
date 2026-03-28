import os

from crewai import LLM
from crewai import Agent, Crew, Process, Task
from crewai.project import CrewBase, agent, crew, task






@CrewBase
class AdvancedHealthIntelligenceAndRiskPredictionSystemCrew:
    """AdvancedHealthIntelligenceAndRiskPredictionSystem crew"""

    
    @agent
    def advanced_health_data_validator_and_metrics_calculator(self) -> Agent:
        
        return Agent(
            config=self.agents_config["advanced_health_data_validator_and_metrics_calculator"],
            
            
            tools=[],
            reasoning=False,
            max_reasoning_attempts=None,
            inject_date=True,
            allow_delegation=False,
            max_iter=25,
            max_rpm=None,
            
            
            max_execution_time=None,
            llm=LLM(
                model="gemini/gemini-2.5-flash-lite",
                temperature=0.7,
                
            ),
            
        )
    
    @agent
    def ai_health_intelligence_and_risk_assessment_specialist(self) -> Agent:
        
        return Agent(
            config=self.agents_config["ai_health_intelligence_and_risk_assessment_specialist"],
            
            
            tools=[],
            reasoning=False,
            max_reasoning_attempts=None,
            inject_date=True,
            allow_delegation=False,
            max_iter=25,
            max_rpm=None,
            
            
            max_execution_time=None,
            llm=LLM(
                model="gemini/gemini-2.5-flash-lite",
                temperature=0.7,
                
            ),
            
        )
    
    @agent
    def advanced_health_intelligence_report_generator(self) -> Agent:
        
        return Agent(
            config=self.agents_config["advanced_health_intelligence_report_generator"],
            
            
            tools=[],
            reasoning=False,
            max_reasoning_attempts=None,
            inject_date=True,
            allow_delegation=False,
            max_iter=25,
            max_rpm=None,
            
            
            max_execution_time=None,
            llm=LLM(
                model="gemini/gemini-2.5-flash-lite",
                temperature=0.7,
                
            ),
            
        )
    

    
    @task
    def validate_inputs_and_calculate_advanced_health_metrics(self) -> Task:
        return Task(
            config=self.tasks_config["validate_inputs_and_calculate_advanced_health_metrics"],
            markdown=False,
            
            
        )
    
    @task
    def advanced_health_intelligence_analysis_and_risk_assessment(self) -> Task:
        return Task(
            config=self.tasks_config["advanced_health_intelligence_analysis_and_risk_assessment"],
            markdown=False,
            
            
        )
    
    @task
    def generate_advanced_health_intelligence_report(self) -> Task:
        return Task(
            config=self.tasks_config["generate_advanced_health_intelligence_report"],
            markdown=False,
            
            
        )
    

    @crew
    def crew(self) -> Crew:
        """Creates the AdvancedHealthIntelligenceAndRiskPredictionSystem crew"""
        return Crew(
            agents=self.agents,  # Automatically created by the @agent decorator
            tasks=self.tasks,  # Automatically created by the @task decorator
            process=Process.sequential,
            verbose=True,
            chat_llm=LLM(model="openai/gpt-4o-mini"),
        )


