"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, Phone, ShieldCheck, Activity, BarChart3, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"

export default function LandingPage() {
  const router = useRouter()
  const [isConsentOpen, setIsConsentOpen] = useState(false)
  const [formData, setFormData] = useState({
    practiceName: "",
    phoneNumber: "",
    cityState: "",
  })
  const [consentGiven, setConsentGiven] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleStartTest = async () => {
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch('/api/call', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start test')
      }

      router.push(`/dashboard/${data.callId}`)
    } catch (err) {
      console.error(err)
      setError("Something went wrong. Please try again.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-hidden relative">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="container mx-auto px-4 py-12 md:py-24 relative z-10">
        <div className="flex flex-col items-center text-center mb-16 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="outline" className="px-4 py-1 text-sm border-primary/50 text-primary bg-primary/10 mb-4">
              AI-Powered Mystery Shopper
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold tracking-tight max-w-4xl"
          >
            How many new patients is your <span className="text-primary">front desk</span> losing?
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl"
          >
            Run a live AI mystery call to your practice right now. Get an instant 100-point scorecard on speed, empathy, and booking skills.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start max-w-5xl mx-auto">
          {/* Left Column: Features */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="space-y-8"
          >
            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary h-fit">
                <Phone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Live AI Simulation</h3>
                <p className="text-muted-foreground">Our AI calls your practice and acts like a real new patient, navigating phone trees and asking tough questions.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary h-fit">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Real-time Analysis</h3>
                <p className="text-muted-foreground">Listen in live as the call happens. See the AI analyze tone, speed, and objection handling in real-time.</p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 rounded-xl bg-primary/10 text-primary h-fit">
                <BarChart3 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Objective Scorecard</h3>
                <p className="text-muted-foreground">Receive a detailed 0-100 score based on 9 key performance indicators, not subjective opinions.</p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle>Run Your Free Scorecard</CardTitle>
                <CardDescription>Enter your practice details to start the test.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="practiceName">Practice Name</Label>
                  <Input
                    id="practiceName"
                    placeholder="e.g. Bright Smile Dental"
                    value={formData.practiceName}
                    onChange={(e) => setFormData({ ...formData, practiceName: e.target.value })}
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Practice Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="(555) 123-4567"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="bg-background/50"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City & State (Optional)</Label>
                  <Input
                    id="city"
                    placeholder="e.g. Austin, TX"
                    value={formData.cityState}
                    onChange={(e) => setFormData({ ...formData, cityState: e.target.value })}
                    className="bg-background/50"
                  />
                </div>

                <Dialog open={isConsentOpen} onOpenChange={setIsConsentOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full text-lg py-6 mt-4" size="lg"
                      disabled={!formData.practiceName || !formData.phoneNumber}
                    >
                      Run My Scorecard <ArrowRight className="ml-2 w-5 h-5" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Consent to Record</DialogTitle>
                      <DialogDescription>
                        Please confirm you have authority to test this phone number.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                      <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border border-border">
                        <ShieldCheck className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                        <div className="text-sm text-muted-foreground">
                          <p className="mb-2">By proceeding, you confirm that:</p>
                          <ul className="list-disc pl-4 space-y-1">
                            <li>You own or manage this phone number.</li>
                            <li>You consent to the call being recorded for quality analysis.</li>
                            <li>The call will be played live in your browser.</li>
                          </ul>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="consent"
                          checked={consentGiven}
                          onCheckedChange={(c) => setConsentGiven(c as boolean)}
                        />
                        <Label htmlFor="consent" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                          I consent to the live simulated call and recording.
                        </Label>
                      </div>

                      {error && <p className="text-destructive text-sm">{error}</p>}
                    </div>

                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsConsentOpen(false)}>Cancel</Button>
                      <Button onClick={handleStartTest} disabled={!consentGiven || isLoading}>
                        {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                        Start Test
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  No credit card required. Your results are private.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
