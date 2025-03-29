import React, { useState } from 'react'
import { 
  Info, 
  AlertTriangle, 
  AlertOctagon, 
  XOctagon, 
  ChevronDown, 
  ChevronUp, 
  Pill, 
  Stethoscope,
  Thermometer,
  ListChecks, 
  ExternalLink,
  Lightbulb,
  Brain,
  Heart,
  Landmark as LungIcon,
  Droplets,
  Activity,
  Sparkles,
  Shield
} from 'lucide-react'
import { SeverityLevel, getSeverityColor, severityEmoji } from '@/lib/utils'
import { DrugInteraction, getDrugName, getDrugAlternatives, getDrugCategory } from '@/services/drugInteractionService'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'
import { Progress } from '../ui/progress'

interface InteractionResultProps {
  interaction: DrugInteraction
}

interface SymptomCategory {
  icon: React.ReactNode;
  name: string;
  symptoms: string[];
}

export function InteractionResult({ interaction }: InteractionResultProps) {
  const [expanded, setExpanded] = useState(false)
  
  // Get appropriate icon based on severity
  const getIcon = () => {
    switch (interaction.severity) {
      case SeverityLevel.MINOR:
        return <Shield className="h-5 w-5 text-blue-600" />
      case SeverityLevel.MODERATE:
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />
      case SeverityLevel.MAJOR:
        return <AlertOctagon className="h-5 w-5 text-orange-600" />
      case SeverityLevel.CONTRAINDICATED:
        return <XOctagon className="h-5 w-5 text-red-600" />
      default:
        return <AlertTriangle className="h-5 w-5" />
    }
  }
  
  // Get severity level in human readable format
  const getSeverityText = () => {
    switch (interaction.severity) {
      case SeverityLevel.MINOR:
        return "Minor"
      case SeverityLevel.MODERATE:
        return "Moderate"
      case SeverityLevel.MAJOR:
        return "Major"
      case SeverityLevel.CONTRAINDICATED:
        return "Contraindicated"
      default:
        return ""
    }
  }
  
  // Get the color class for the card border based on severity
  const getBorderColor = () => {
    switch (interaction.severity) {
      case SeverityLevel.MINOR:
        return "border-blue-300"
      case SeverityLevel.MODERATE:
        return "border-yellow-300"
      case SeverityLevel.MAJOR:
        return "border-orange-300"
      case SeverityLevel.CONTRAINDICATED:
        return "border-red-300"
      default:
        return ""
    }
  }

  // Get the background color class for severity badge
  const getSeverityBgColor = () => {
    switch (interaction.severity) {
      case SeverityLevel.MINOR:
        return "bg-blue-100 text-blue-800"
      case SeverityLevel.MODERATE:
        return "bg-yellow-100 text-yellow-800"
      case SeverityLevel.MAJOR:
        return "bg-orange-100 text-orange-800"
      case SeverityLevel.CONTRAINDICATED:
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // Get severity risk percentage
  const getSeverityRiskPercentage = () => {
    switch (interaction.severity) {
      case SeverityLevel.MINOR:
        return 25
      case SeverityLevel.MODERATE:
        return 50
      case SeverityLevel.MAJOR:
        return 75
      case SeverityLevel.CONTRAINDICATED:
        return 100
      default:
        return 0
    }
  }

  // Categorize symptoms by body system
  const categorizeSymptoms = (): SymptomCategory[] => {
    const categories: Record<string, SymptomCategory> = {
      neurological: {
        icon: <Brain className="h-4 w-4 text-purple-600" />,
        name: "Neurological",
        symptoms: []
      },
      cardiovascular: {
        icon: <Heart className="h-4 w-4 text-red-600" />,
        name: "Cardiovascular",
        symptoms: []
      },
      respiratory: {
        icon: <LungIcon className="h-4 w-4 text-blue-600" />,
        name: "Respiratory",
        symptoms: []
      },
      gastrointestinal: {
        icon: <Activity className="h-4 w-4 text-green-600" />,
        name: "Gastrointestinal",
        symptoms: []
      },
      hematological: {
        icon: <Droplets className="h-4 w-4 text-red-500" />,
        name: "Hematological",
        symptoms: []
      },
      other: {
        icon: <Sparkles className="h-4 w-4 text-amber-500" />,
        name: "Other",
        symptoms: []
      }
    };

    // Categorize each symptom
    interaction.symptoms.forEach(symptom => {
      const lowerSymptom = symptom.toLowerCase();
      
      if (
        lowerSymptom.includes('headache') || 
        lowerSymptom.includes('dizz') || 
        lowerSymptom.includes('confus') || 
        lowerSymptom.includes('agitat') || 
        lowerSymptom.includes('seiz') || 
        lowerSymptom.includes('tremor') ||
        lowerSymptom.includes('coordinat')
      ) {
        categories.neurological.symptoms.push(symptom);
      } 
      else if (
        lowerSymptom.includes('heart') || 
        lowerSymptom.includes('blood pressure') || 
        lowerSymptom.includes('cardiac') || 
        lowerSymptom.includes('hypotens')
      ) {
        categories.cardiovascular.symptoms.push(symptom);
      } 
      else if (
        lowerSymptom.includes('breath') || 
        lowerSymptom.includes('lung') || 
        lowerSymptom.includes('respirat')
      ) {
        categories.respiratory.symptoms.push(symptom);
      } 
      else if (
        lowerSymptom.includes('nausea') || 
        lowerSymptom.includes('vomit') || 
        lowerSymptom.includes('stomach') || 
        lowerSymptom.includes('diarrhea') || 
        lowerSymptom.includes('digest')
      ) {
        categories.gastrointestinal.symptoms.push(symptom);
      } 
      else if (
        lowerSymptom.includes('blood') || 
        lowerSymptom.includes('bleed') || 
        lowerSymptom.includes('bruis') || 
        lowerSymptom.includes('coagulat')
      ) {
        categories.hematological.symptoms.push(symptom);
      } 
      else {
        categories.other.symptoms.push(symptom);
      }
    });

    // Filter out categories with no symptoms
    return Object.values(categories).filter(category => category.symptoms.length > 0);
  }
  
  const drug1Name = getDrugName(interaction.drug1)
  const drug2Name = getDrugName(interaction.drug2)
  const drug1Alternatives = getDrugAlternatives(interaction.drug1)
  const drug2Alternatives = getDrugAlternatives(interaction.drug2)
  const drug1Category = getDrugCategory(interaction.drug1)
  const drug2Category = getDrugCategory(interaction.drug2)
  const symptomCategories = categorizeSymptoms()
  const severityRisk = getSeverityRiskPercentage()
  
  return (
    <Card className={`mb-4 border-l-4 ${getBorderColor()} hover:shadow-lg transition-shadow`}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {getIcon()}
            <Badge variant="outline" className={`capitalize font-medium ${getSeverityBgColor()}`}>
              {severityEmoji[interaction.severity]} {getSeverityText()}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setExpanded(!expanded)}
            aria-label={expanded ? 'Show less' : 'Show more'}
            className="hover:bg-gray-100"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
        <CardTitle className="text-xl mt-2 flex flex-wrap items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-md">
                  <Pill className="h-5 w-5 text-blue-600" />
                  <span>{drug1Name}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{drug1Category}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <span className="text-gray-400">+</span>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1 bg-blue-50 px-2 py-1 rounded-md">
                  <Pill className="h-5 w-5 text-blue-600" />
                  <span>{drug2Name}</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{drug2Category}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardTitle>
        <CardDescription className="mt-2">{interaction.description}</CardDescription>
      </CardHeader>
      
      {!expanded && (
        <CardContent className="pt-0 pb-3">
          <div className="flex items-center gap-3 mt-2">
            <div className="text-sm font-medium min-w-24">Severity Level:</div>
            <div className="flex-1">
              <Progress value={severityRisk} className={`h-2 ${
                interaction.severity === SeverityLevel.MINOR ? 'bg-blue-100' :
                interaction.severity === SeverityLevel.MODERATE ? 'bg-yellow-100' :
                interaction.severity === SeverityLevel.MAJOR ? 'bg-orange-100' :
                'bg-red-100'
              }`} />
            </div>
            <div className="text-sm font-medium">{severityRisk}%</div>
          </div>
        </CardContent>
      )}
      
      {expanded && (
        <>
          <CardContent className="pt-1">
            <div className="space-y-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="text-sm font-medium min-w-24">Severity Level:</div>
                <div className="flex-1">
                  <Progress value={severityRisk} className={`h-2 ${
                    interaction.severity === SeverityLevel.MINOR ? 'bg-blue-100' :
                    interaction.severity === SeverityLevel.MODERATE ? 'bg-yellow-100' :
                    interaction.severity === SeverityLevel.MAJOR ? 'bg-orange-100' :
                    'bg-red-100'
                  }`} />
                </div>
                <div className="text-sm font-medium">{severityRisk}%</div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-sm flex items-center gap-2 mb-3 text-gray-700">
                  <Thermometer className="h-4 w-4 text-red-500" />
                  Symptoms:
                </h4>
                
                {symptomCategories.length > 0 ? (
                  <div className="space-y-3">
                    {symptomCategories.map((category, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-lg border">
                        <div className="flex items-center gap-2 mb-2 text-sm font-medium">
                          {category.icon}
                          <span>{category.name} ({category.symptoms.length})</span>
                        </div>
                        <ul className="list-disc pl-5 space-y-1">
                          {category.symptoms.map((symptom, index) => (
                            <li key={index} className="text-sm">{symptom}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <ul className="list-disc pl-5 space-y-1">
                    {interaction.symptoms.map((symptom, index) => (
                      <li key={index} className="text-sm">{symptom}</li>
                    ))}
                  </ul>
                )}
              </div>
              
              <div className="p-4 border rounded-lg">
                <h4 className="font-medium text-sm flex items-center gap-2 mb-2 text-gray-700">
                  <Stethoscope className="h-4 w-4 text-blue-500" />
                  Mechanism of Interaction:
                </h4>
                <p className="text-sm text-gray-700">{interaction.mechanism}</p>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-sm flex items-center gap-2 mb-3 text-gray-700">
                  <ListChecks className="h-4 w-4 text-blue-500" />
                  Recommendations:
                </h4>
                <ul className="list-disc pl-5 space-y-2">
                  {interaction.recommendations.map((recommendation, index) => (
                    <li key={index} className="text-sm">{recommendation}</li>
                  ))}
                </ul>
              </div>
              
              <div className="p-4 border rounded-lg bg-amber-50 border-amber-200">
                <h4 className="font-medium text-sm flex items-center gap-2 mb-3 text-gray-700">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  Alternative Medications:
                </h4>
                <div className="space-y-3">
                  <div>
                    <span className="text-sm font-medium">Alternatives for {drug1Name}: </span>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {drug1Alternatives.length > 0 ? (
                        drug1Alternatives.map(alt => (
                          <Badge key={alt} variant="outline" className="bg-white">
                            <Pill className="h-3 w-3 mr-1 text-blue-500" />
                            {getDrugName(alt)}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500">No alternatives found</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <span className="text-sm font-medium">Alternatives for {drug2Name}: </span>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {drug2Alternatives.length > 0 ? (
                        drug2Alternatives.map(alt => (
                          <Badge key={alt} variant="outline" className="bg-white">
                            <Pill className="h-3 w-3 mr-1 text-blue-500" />
                            {getDrugName(alt)}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-gray-500">No alternatives found</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter className="text-xs text-gray-500 pt-0 flex justify-between items-center border-t mt-4">
            <div>Severity level: <span className="font-medium">{getSeverityText()}</span></div>
            <Button variant="link" size="sm" className="h-auto p-0 text-xs text-blue-600">
              <ExternalLink className="h-3 w-3 mr-1" />
              Learn more
            </Button>
          </CardFooter>
        </>
      )}
    </Card>
  )
}