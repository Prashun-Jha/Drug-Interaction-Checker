import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { DrugSelector } from './DrugSelector'
import { InteractionResult } from './InteractionResult'
import { Button } from '../ui/button'
import { Loader2, Search, XCircle, Info, Pill, AlertTriangle, ShieldCheck, Beaker, Clipboard } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '../ui/alert'
import { DrugInteraction, checkDrugInteraction } from '@/services/drugInteractionService'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Progress } from '../ui/progress'
import { Badge } from '../ui/badge'

export function DrugInteractionChecker() {
  const [selectedDrugs, setSelectedDrugs] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [interactions, setInteractions] = useState<DrugInteraction[]>([])
  const [activeTab, setActiveTab] = useState<string>('checker')
  const [scanProgress, setScanProgress] = useState(0)
  const [recentlyCheckedDrugs, setRecentlyCheckedDrugs] = useState<string[][]>([])

  // Reset error state when selected drugs change
  useEffect(() => {
    setError(null)
  }, [selectedDrugs])

  // Simulating scan progress when loading
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setScanProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 10
        })
      }, 100)
      
      return () => {
        clearInterval(interval)
        setScanProgress(0)
      }
    }
  }, [loading])

  // Save recently checked drug combinations
  useEffect(() => {
    if (interactions.length > 0 && selectedDrugs.length >= 2) {
      setRecentlyCheckedDrugs(prev => {
        const newCombination = [...selectedDrugs]
        // Don't add duplicate combinations
        if (!prev.some(combo => 
          combo.length === newCombination.length && 
          combo.every(drug => newCombination.includes(drug))
        )) {
          return [newCombination, ...prev].slice(0, 5) // Keep only last 5 combinations
        }
        return prev
      })
    }
  }, [interactions, selectedDrugs])

  const handleCheckInteractions = async () => {
    if (selectedDrugs.length < 2) {
      setError('Please select at least 2 medications to check for interactions')
      setInteractions([])
      return
    }

    setLoading(true)
    setError(null)
    setInteractions([])
    
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const results = await checkDrugInteraction(selectedDrugs)
      setInteractions(results)
      
      if (results.length === 0) {
        setError('No known interactions found between the selected medications')
      }
    } catch (err) {
      setError('An error occurred while checking for interactions. Please try again later.')
      console.error('Error checking interactions:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDrugSelect = (drugs: string[]) => {
    setSelectedDrugs(drugs)
  }

  const handleClearResults = () => {
    setInteractions([])
    setError(null)
  }

  const handleQuickCheck = (drugCombo: string[]) => {
    setSelectedDrugs(drugCombo)
    // Check interactions automatically after setting drugs
    setTimeout(() => {
      handleCheckInteractions()
    }, 100)
  }

  // Sort interactions by severity (most severe first)
  const sortedInteractions = [...interactions].sort((a, b) => {
    const severityOrder = {
      'contraindicated': 0,
      'major': 1,
      'moderate': 2,
      'minor': 3
    }
    return severityOrder[a.severity] - severityOrder[b.severity]
  })

  return (
    <div className="space-y-6 pb-8">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 rounded-xl shadow-md">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Drug Interaction Checker</h1>
          <p className="text-blue-100">
            Check for potential interactions between your medications and understand possible health risks
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        <Tabs defaultValue="checker" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full mb-2">
            <TabsTrigger value="checker" className="flex-1 rounded-md">
              <Search className="h-4 w-4 mr-2" />
              Interaction Checker
            </TabsTrigger>
            <TabsTrigger value="history" className="flex-1 rounded-md">
              <Clipboard className="h-4 w-4 mr-2" />
              Recent Checks
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="checker" className="mt-4">
            <Card className="border shadow-sm bg-white">
              <CardHeader className="pb-4 border-b">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Beaker className="h-5 w-5 text-blue-500" />
                  Check Drug Interactions
                </CardTitle>
                <CardDescription>
                  Search and select your medications to check for potential interactions
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pt-6">
                <DrugSelector 
                  selectedDrugs={selectedDrugs} 
                  onDrugSelect={handleDrugSelect} 
                />

                {loading && (
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Checking drug interactions...
                      </span>
                      <span>{scanProgress}%</span>
                    </div>
                    <Progress value={scanProgress} className="h-2" />
                  </div>
                )}

                {error && (
                  <Alert variant={error.includes('No known interactions') ? 'success' : 'destructive'} className="mt-4">
                    {error.includes('No known interactions') ? (
                      <ShieldCheck className="h-4 w-4" />
                    ) : (
                      <AlertTriangle className="h-4 w-4" />
                    )}
                    <AlertTitle>{error.includes('No known interactions') ? 'Good News' : 'Error'}</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
              
              <CardFooter className="flex gap-2 justify-end border-t pt-4">
                <Button 
                  variant="outline" 
                  onClick={handleClearResults}
                  disabled={loading || (!interactions.length && !error)}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Clear
                </Button>
                <Button 
                  onClick={handleCheckInteractions} 
                  disabled={selectedDrugs.length < 2 || loading}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Check Interactions
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>

            {sortedInteractions.length > 0 && (
              <div className="mt-8 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-medium text-gray-800">
                      Interaction Results
                    </h3>
                    <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
                      {sortedInteractions.length} found
                    </Badge>
                  </div>
                  <Button variant="ghost" onClick={handleClearResults} className="h-8 px-2">
                    <XCircle className="h-4 w-4 mr-1" />
                    Clear Results
                  </Button>
                </div>

                <div className="space-y-4">
                  {sortedInteractions.map((interaction, index) => (
                    <InteractionResult key={interaction.id || index} interaction={interaction} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="history" className="mt-4">
            <Card className="border shadow-sm bg-white">
              <CardHeader className="border-b">
                <CardTitle className="text-xl flex items-center gap-2">
                  <Clipboard className="h-5 w-5 text-blue-500" />
                  Recently Checked Combinations
                </CardTitle>
                <CardDescription>
                  View your previous drug interaction checks and quickly run them again
                </CardDescription>
              </CardHeader>
              
              <CardContent className="pt-6">
                {recentlyCheckedDrugs.length > 0 ? (
                  <div className="space-y-3">
                    {recentlyCheckedDrugs.map((drugCombo, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => handleQuickCheck(drugCombo)}
                      >
                        <div className="flex items-center gap-2">
                          <Pill className="h-5 w-5 text-blue-500" />
                          <span className="font-medium">
                            {drugCombo.map((drug, i) => (
                              <React.Fragment key={drug}>
                                {i > 0 && <span className="mx-1 text-gray-400">+</span>}
                                <span>{drug}</span>
                              </React.Fragment>
                            ))}
                          </span>
                        </div>
                        <Button size="sm" variant="outline" className="text-sm">Check Again</Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center text-gray-500">
                    <Clipboard className="h-12 w-12 mb-3 text-gray-300" />
                    <h4 className="text-lg font-medium">No Recent Checks</h4>
                    <p className="mt-2 max-w-md">
                      Once you check for interactions between medications, they will appear here for quick reference
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}