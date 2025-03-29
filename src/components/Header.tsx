import Link from 'next/link';
import { 
  Search, 
  FileText, 
  ShieldCheck, 
  Settings, 
  Pill, 
  Mic, 
  Camera, 
  FileImage, 
  Info,
  Accessibility
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="flex-shrink-0 flex items-center">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-2 rounded-lg shadow-sm">
                <Pill className="h-5 w-5" />
              </div>
              <span className="ml-2 text-xl font-bold text-gray-900">Drug Interaction Checker</span>
            </div>
            <Badge variant="outline" className="hidden md:inline-flex bg-blue-50 text-blue-800 ml-2">v2.0</Badge>
          </div>

          <div className="hidden md:block">
            <nav className="flex items-center space-x-3">
              <Link href="#" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <Search className="h-4 w-4 mr-1.5" />
                <span>Checker</span>
              </Link>
              <Link href="#" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <FileText className="h-4 w-4 mr-1.5" />
                <span>Guide</span>
              </Link>
              <Link href="#" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <ShieldCheck className="h-4 w-4 mr-1.5" />
                <span>Safety</span>
              </Link>
              <Link href="#accessibility" className="text-gray-600 hover:text-blue-600 px-3 py-2 rounded-md text-sm font-medium flex items-center">
                <Accessibility className="h-4 w-4 mr-1.5" />
                <span>Accessibility</span>
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="rounded-full hidden md:flex">
              <Info className="h-4 w-4 mr-1.5" />
              How to use
            </Button>
            <Badge variant="outline" className="bg-green-50 text-green-800 flex items-center gap-1.5 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500"></span>
              New Features
            </Badge>
          </div>
        </div>

        {/* Featured banner for new features */}
        <div className="py-2 px-4 bg-blue-50 text-blue-800 rounded-md mb-4 text-sm flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Mic className="h-4 w-4" />
              <span>Voice Input</span>
            </div>
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4" />
              <span>Barcode Scanning</span>
            </div>
            <div className="flex items-center gap-2">
              <FileImage className="h-4 w-4" />
              <span>Prescription OCR</span>
            </div>
          </div>
          <Link href="#learn-more" className="text-blue-600 text-xs font-medium hover:underline">
            Learn more
          </Link>
        </div>
      </div>
    </header>
  );
} 