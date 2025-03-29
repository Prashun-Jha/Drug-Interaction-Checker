import { useState, useEffect, useRef } from 'react'
import { getAllDrugs, getInteractingDrugs, getDrugCategory, getCommonMedications } from '@/services/drugInteractionService'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { 
  X, 
  PlusCircle, 
  Search, 
  Pill, 
  AlertTriangle, 
  Info, 
  TrendingUp, 
  Sparkles, 
  History,
  Mic,
  MicOff,
  Camera,
  Scan,
  FileText
} from 'lucide-react'
import { Badge } from '../ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip'
import dynamic from 'next/dynamic'
import { Progress } from '../ui/progress'

// Import the actual components we created
import { VoiceInput } from '../input-methods/VoiceInput'
import { QRCodeScanner } from '../input-methods/QRCodeScanner'
import { ImageUpload } from '../input-methods/ImageUpload'

interface Drug {
  id: string
  name: string
  category?: string
}

interface DrugSelectorProps {
  selectedDrugs: string[]
  onDrugSelect: (drugs: string[]) => void
}

export function DrugSelector({ selectedDrugs, onDrugSelect }: DrugSelectorProps) {
  const [drugs, setDrugs] = useState<Drug[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filteredDrugs, setFilteredDrugs] = useState<Drug[]>([])
  const [dropdownVisible, setDropdownVisible] = useState(false)
  const [suggestedDrugs, setSuggestedDrugs] = useState<Drug[]>([])
  const [commonDrugs, setCommonDrugs] = useState<Drug[]>([])
  const [recentlyViewedDrugs, setRecentlyViewedDrugs] = useState<Drug[]>([])
  const [isFocused, setIsFocused] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  
  // Multi-format input states
  const [isVoiceInputActive, setIsVoiceInputActive] = useState(false)
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false)
  const [isImageUploadOpen, setIsImageUploadOpen] = useState(false)
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const [processingProgress, setProcessingProgress] = useState(0)
  
  // Voice input handlers
  const handleVoiceInputResult = (transcript: string) => {
    setSearchTerm(transcript)
    setIsVoiceInputActive(false)
    
    // Try to match with a drug directly
    const matchedDrug = drugs.find(drug => 
      drug.name.toLowerCase() === transcript.toLowerCase() ||
      transcript.toLowerCase().includes(drug.name.toLowerCase())
    )
    
    if (matchedDrug) {
      handleDrugSelect(matchedDrug.id)
    }
  }

  const toggleVoiceInput = () => {
    setIsVoiceInputActive(!isVoiceInputActive)
    if (!isVoiceInputActive) {
      setIsQRScannerOpen(false)
      setIsImageUploadOpen(false)
    }
  }

  // QR/Barcode scanner handlers
  const handleQRScanResult = (result: string) => {
    console.log("QR scan result:", result);
    
    // Extract medication name from QR result format (e.g., "NDC:XXXXX Medication Name")
    const medNameMatch = result.match(/(?:NDC:[^ ]+ )?(.+)/i);
    const medicationName = medNameMatch ? medNameMatch[1] : result;
    
    setSearchTerm(medicationName);
    
    // Try to match with a drug directly
    const matchedDrug = drugs.find(drug => 
      drug.name.toLowerCase() === medicationName.toLowerCase() ||
      drug.name.toLowerCase().includes(medicationName.toLowerCase()) ||
      medicationName.toLowerCase().includes(drug.name.toLowerCase())
    );
    
    if (matchedDrug) {
      handleDrugSelect(matchedDrug.id);
    }
    
    setIsQRScannerOpen(false);
  }

  const toggleQRScanner = () => {
    setIsQRScannerOpen(!isQRScannerOpen)
    if (!isQRScannerOpen) {
      setIsVoiceInputActive(false)
      setIsImageUploadOpen(false)
    }
  }

  // OCR image processing
  const handleImageCapture = (imageData: string) => {
    setIsProcessingImage(true)
    setProcessingProgress(0)
    
    // The actual OCR processing is handled in the ImageUpload component
    // This function is called when OCR completes with results
    
    // Simulate processing completion after a moment
    setTimeout(() => {
      setIsProcessingImage(false)
      
      // We can add logic here to extract medication names from OCR text
      // and match them with our drug database
      // For now, the ImageUpload component does this
    }, 1000)
  }

  const toggleImageUpload = () => {
    setIsImageUploadOpen(!isImageUploadOpen)
    if (!isImageUploadOpen) {
      setIsVoiceInputActive(false)
      setIsQRScannerOpen(false)
    }
  }

  useEffect(() => {
    // Load all available drugs from the service
    const allDrugs = getAllDrugs()
    setDrugs(allDrugs)

    // Get common medications
    const commonMeds = getCommonMedications()
    const commonDrugsList = allDrugs.filter(drug => commonMeds.includes(drug.id))
    setCommonDrugs(commonDrugsList)

    // Load recently viewed drugs from localStorage if available
    try {
      const storedRecent = localStorage.getItem('recentDrugs')
      if (storedRecent) {
        const recentIds = JSON.parse(storedRecent) as string[]
        const recentDrugs = allDrugs.filter(drug => recentIds.includes(drug.id))
        setRecentlyViewedDrugs(recentDrugs.slice(0, 3))
      }
    } catch (e) {
      console.error('Error loading recent drugs from localStorage', e)
    }
  }, [])

  useEffect(() => {
    // Filter drugs based on search term
    if (searchTerm) {
      const filtered = drugs.filter(drug => 
        drug.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
      setFilteredDrugs(filtered)
      setDropdownVisible(true)
    } else {
      setFilteredDrugs([])
      setDropdownVisible(false)
    }
  }, [searchTerm, drugs])

  useEffect(() => {
    // Get suggested drugs that may have interactions with the selected drugs
    if (selectedDrugs.length > 0) {
      const interactingDrugIds = getInteractingDrugs(selectedDrugs)
      const suggestions = drugs.filter(drug => 
        interactingDrugIds.includes(drug.id) && !selectedDrugs.includes(drug.id)
      ).slice(0, 4) // Show up to 4 suggestions
      setSuggestedDrugs(suggestions)
    } else {
      setSuggestedDrugs([])
    }
  }, [selectedDrugs, drugs])

  useEffect(() => {
    // Handle click outside to close dropdown
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownVisible(false)
        setIsFocused(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleDrugSelect = (drugId: string) => {
    if (!selectedDrugs.includes(drugId)) {
      const newSelectedDrugs = [...selectedDrugs, drugId]
      onDrugSelect(newSelectedDrugs)
      
      // Add to recently viewed drugs in localStorage
      try {
        const storedRecent = localStorage.getItem('recentDrugs')
        let recentIds: string[] = storedRecent ? JSON.parse(storedRecent) : []
        // Remove if already exists to move to front
        recentIds = recentIds.filter(id => id !== drugId)
        // Add to front
        recentIds.unshift(drugId)
        // Keep only latest 10
        recentIds = recentIds.slice(0, 10)
        localStorage.setItem('recentDrugs', JSON.stringify(recentIds))
        
        // Update state with recently viewed
        const recentDrugs = drugs.filter(drug => recentIds.includes(drug.id))
        setRecentlyViewedDrugs(recentDrugs.slice(0, 3))
      } catch (e) {
        console.error('Error saving to localStorage', e)
      }
    }
    
    setSearchTerm('')
    setDropdownVisible(false)
    
    // Focus back on input for easier multiple selections
    setTimeout(() => {
      inputRef.current?.focus()
    }, 100)
  }

  const handleRemoveDrug = (drugId: string) => {
    const newSelectedDrugs = selectedDrugs.filter(id => id !== drugId)
    onDrugSelect(newSelectedDrugs)
  }

  const getDrugNameById = (id: string): string => {
    const drug = drugs.find(d => d.id === id)
    return drug ? drug.name : id;
  }

  const handleFocus = () => {
    setIsFocused(true)
    if (searchTerm) {
      setDropdownVisible(true)
    }
  }

  const handleClearSearch = () => {
    setSearchTerm('')
    inputRef.current?.focus()
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 relative" ref={dropdownRef}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Input
              ref={inputRef}
              type="text"
              placeholder="Type medication name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              onFocus={handleFocus}
              className="pl-10"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              <Search className="h-5 w-5" />
            </div>
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          
          {/* Multi-format input buttons */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={toggleVoiceInput}
                  className={isVoiceInputActive ? "bg-blue-100 text-blue-800" : ""}
                >
                  {isVoiceInputActive ? (
                    <MicOff className="h-5 w-5" />
                  ) : (
                    <Mic className="h-5 w-5" />
                  )}
                  <span className="sr-only">Voice Input</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Voice Input</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={toggleQRScanner}
                  className={isQRScannerOpen ? "bg-blue-100 text-blue-800" : ""}
                >
                  <Scan className="h-5 w-5" />
                  <span className="sr-only">Scan Barcode</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Scan Barcode/QR Code</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="outline" 
                  size="icon"
                  onClick={toggleImageUpload}
                  className={isImageUploadOpen ? "bg-blue-100 text-blue-800" : ""}
                >
                  <FileText className="h-5 w-5" />
                  <span className="sr-only">Upload Prescription</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Upload Prescription</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        
        {/* Voice input modal */}
        {isVoiceInputActive && (
          <div className="mt-2 p-4 border rounded-lg bg-white shadow-md">
            <VoiceInput 
              onResult={handleVoiceInputResult}
              onStop={() => setIsVoiceInputActive(false)}
            />
          </div>
        )}
        
        {/* QR/Barcode scanner modal */}
        {isQRScannerOpen && (
          <div className="mt-2 p-4 border rounded-lg bg-white shadow-md">
            <QRCodeScanner 
              onResult={handleQRScanResult}
              onCancel={() => setIsQRScannerOpen(false)}
            />
          </div>
        )}
        
        {/* Image upload/OCR modal */}
        {isImageUploadOpen && (
          <div className="mt-2 p-4 border rounded-lg bg-white shadow-md">
            <ImageUpload 
              onImageCapture={handleImageCapture}
              onCancel={() => setIsImageUploadOpen(false)}
              isProcessing={isProcessingImage}
              processingProgress={processingProgress}
            />
          </div>
        )}
        
        {/* Search results dropdown */}
        {dropdownVisible && filteredDrugs.length > 0 && (
          <div className="absolute z-10 mt-1 w-full bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
            <div className="p-2 bg-blue-50 text-sm font-medium text-blue-700 border-b">
              Search Results ({filteredDrugs.length})
            </div>
            <ul className="py-1 text-sm">
              {filteredDrugs.map(drug => (
                <li 
                  key={drug.id}
                  className="px-3 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between"
                  onClick={() => handleDrugSelect(drug.id)}
                >
                  <div className="flex items-center gap-2">
                    <Pill className="h-4 w-4 text-blue-500" />
                    <span>{drug.name}</span>
                  </div>
                  {suggestedDrugs.some(d => d.id === drug.id) && (
                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      Potential Interaction
                    </Badge>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      
      {/* Display selected drugs */}
      <div>
        <div className="text-sm font-medium text-gray-700 mb-2">Selected Medications:</div>
        {selectedDrugs.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {selectedDrugs.map(drugId => (
              <Badge key={drugId} variant="secondary" className="px-3 py-1">
                <Pill className="h-4 w-4 mr-1.5" />
                {getDrugNameById(drugId)}
                <button
                  type="button"
                  onClick={() => handleRemoveDrug(drugId)}
                  className="ml-1.5 text-gray-500 hover:text-gray-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        ) : (
          <div className="text-gray-500 text-sm bg-gray-50 p-3 rounded-md border">
            No medications selected. Add medications to check for interactions.
          </div>
        )}
      </div>
      
      {/* Display suggested drugs (if any) */}
      {suggestedDrugs.length > 0 && (
        <div>
          <div className="text-sm font-medium text-amber-700 mb-2 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" />
            <span>Potential Interactions:</span>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-md p-3">
            <div className="text-sm text-amber-800 mb-2">
              The following medications may interact with your current selection:
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedDrugs.map(drug => (
                <Badge 
                  key={drug.id} 
                  variant="outline" 
                  className="bg-white cursor-pointer hover:bg-amber-100 transition-colors"
                  onClick={() => handleDrugSelect(drug.id)}
                >
                  <Pill className="h-3 w-3 mr-1 text-amber-600" />
                  {drug.name}
                  <PlusCircle className="h-3 w-3 ml-1 text-amber-600" />
                </Badge>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Display common medications */}
      {selectedDrugs.length === 0 && commonDrugs.length > 0 && (
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-blue-600" />
            <span>Common Medications:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {commonDrugs.map(drug => (
              <Badge 
                key={drug.id} 
                variant="outline" 
                className="bg-gray-50 hover:bg-blue-50 cursor-pointer transition-colors"
                onClick={() => handleDrugSelect(drug.id)}
              >
                <Pill className="h-3 w-3 mr-1 text-blue-600" />
                {drug.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
      
      {/* Display recently viewed drugs */}
      {selectedDrugs.length === 0 && recentlyViewedDrugs.length > 0 && (
        <div>
          <div className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1.5">
            <History className="h-4 w-4 text-purple-600" />
            <span>Recently Viewed:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {recentlyViewedDrugs.map(drug => (
              <Badge 
                key={drug.id} 
                variant="outline" 
                className="bg-gray-50 hover:bg-purple-50 cursor-pointer transition-colors"
                onClick={() => handleDrugSelect(drug.id)}
              >
                <Pill className="h-3 w-3 mr-1 text-purple-600" />
                {drug.name}
              </Badge>
            ))}
          </div>
        </div>
      )}
      
      {/* Tip section */}
      <div className="text-xs text-gray-500 bg-blue-50 rounded-md p-3 border border-blue-100 flex items-start gap-2">
        <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <p className="font-medium text-blue-700 mb-1">Tip</p>
          <p>Try our new input methods! You can now search medications using:</p>
          <ul className="list-disc pl-5 mt-1">
            <li>Voice input - just say the medication name</li>
            <li>Barcode scanning - scan medication packaging</li>
            <li>Prescription upload - take a photo of your prescription</li>
          </ul>
        </div>
      </div>
    </div>
  )
} 