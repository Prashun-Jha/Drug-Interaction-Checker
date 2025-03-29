"use client"

import { DrugInteractionChecker } from '@/components/drug-interaction/DrugInteractionChecker'
import { Header } from '@/components/Header'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Header />
      <div className="container mx-auto pt-6 pb-20">
        <DrugInteractionChecker />
      </div>
      <footer className="py-6 border-t bg-white/80 backdrop-blur-md text-center text-sm text-gray-500">
        <div className="container mx-auto">
          <p>Drug Interaction Checker — A tool to help identify potential medication interactions</p>
          <p className="mt-1">This is a demonstration tool and should not replace medical advice from healthcare professionals.</p>
        </div>
      </footer>
    </main>
  )
}
