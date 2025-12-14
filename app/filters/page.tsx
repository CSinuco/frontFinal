"use client"

import { useState, useEffect } from "react"
import { Phase, type ProcessedData } from "../../src/types"
import { api } from "../../src/api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Database, ArrowLeft, Loader2, Edit, Save, X } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

export default function FiltersPage() {
  const [selectedPhase, setSelectedPhase] = useState<Phase>(Phase.INTEGRATION)
  const [allData, setAllData] = useState<ProcessedData[]>([])
  const [filteredResults, setFilteredResults] = useState<ProcessedData[]>([])
  const [loading, setLoading] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editData, setEditData] = useState<Partial<ProcessedData>>({})
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadAllData()
  }, [])

  useEffect(() => {
    if (allData.length > 0) {
      const filtered = allData.filter((item) => item.phase === selectedPhase)
      setFilteredResults(filtered)
    }
  }, [selectedPhase, allData])

  const loadAllData = async () => {
    setLoading(true)
    try {
      console.log("[v0] Loading all processed data from backend...")
      const data = await api.getAllProcessedData()
      console.log("[v0] Loaded data:", data)
      setAllData(data)
      // Initial filter
      const filtered = data.filter((item) => item.phase === selectedPhase)
      setFilteredResults(filtered)
    } catch (error) {
      console.error("Error loading data:", error)
      setAllData([])
      setFilteredResults([])
    } finally {
      setLoading(false)
    }
  }

  const startEditing = (item: ProcessedData) => {
    setEditingId(item.id_processed)
    setEditData({
      phase: item.phase,
      payment: item.payment,
      risk: item.risk,
      legal: item.legal,
      technical: item.technical,
      commercial: item.commercial,
    })
  }

  const cancelEditing = () => {
    setEditingId(null)
    setEditData({})
  }

  const saveChanges = async (id: number) => {
    setSaving(true)
    try {
      await api.updateProcessedData(id, editData)
      toast({
        title: "Success",
        description: "Changes saved successfully",
      })
      // Reload data to reflect changes
      await loadAllData()
      setEditingId(null)
      setEditData({})
    } catch (error) {
      console.error("Error saving changes:", error)
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-primary" />
            <h1 className="text-2xl font-semibold text-balance">Merchant Memory Hub</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Raw Events
            </Button>
          </Link>

          <Card>
            <CardHeader>
              <CardTitle>Filter by Phase</CardTitle>
              <CardDescription>Select a phase to view all related records</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-end gap-4">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="phase">Phase</Label>
                  <Select value={selectedPhase} onValueChange={(value) => setSelectedPhase(value as Phase)}>
                    <SelectTrigger id="phase">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.values(Phase).map((phase) => (
                        <SelectItem key={phase} value={phase}>
                          {phase}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={loadAllData} disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    "Refresh"
                  )}
                </Button>
              </div>

              {allData.length > 0 && (
                <div className="text-sm text-muted-foreground">
                  Total records loaded: {allData.length} • Showing: {filteredResults.length}
                </div>
              )}
            </CardContent>
          </Card>

          {loading ? (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </CardContent>
            </Card>
          ) : filteredResults.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  Results ({filteredResults.length} {filteredResults.length === 1 ? "record" : "records"})
                </h2>
                <Badge variant="secondary">{selectedPhase}</Badge>
              </div>

              <div className="space-y-4">
                {filteredResults.map((item) => {
                  const isEditing = editingId === item.id_processed

                  return (
                    <Card key={item.id_processed}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-lg">{item.merchant || "Unknown Merchant"}</CardTitle>
                            <CardDescription>
                              {item.country} • Updated {new Date(item.last_updated).toLocaleDateString()}
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            {isEditing ? (
                              <>
                                <Button size="sm" onClick={() => saveChanges(item.id_processed)} disabled={saving}>
                                  {saving ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <>
                                      <Save className="w-4 h-4 mr-1" />
                                      Save
                                    </>
                                  )}
                                </Button>
                                <Button size="sm" variant="ghost" onClick={cancelEditing} disabled={saving}>
                                  <X className="w-4 h-4 mr-1" />
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <Button size="sm" variant="outline" onClick={() => startEditing(item)}>
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor={`phase-${item.id_processed}`}>Phase</Label>
                          {isEditing ? (
                            <Select
                              value={editData.phase || item.phase}
                              onValueChange={(value) => setEditData({ ...editData, phase: value as Phase })}
                            >
                              <SelectTrigger id={`phase-${item.id_processed}`}>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {Object.values(Phase).map((phase) => (
                                  <SelectItem key={phase} value={phase}>
                                    {phase}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <Badge>{item.phase}</Badge>
                          )}
                        </div>

                        {item.project_name && (
                          <div>
                            <h4 className="font-semibold text-sm mb-1">Project</h4>
                            <p className="text-sm text-muted-foreground">{item.project_name}</p>
                          </div>
                        )}

                        {item.summary && (
                          <div>
                            <h4 className="font-semibold text-sm mb-1">Summary</h4>
                            <p className="text-sm text-muted-foreground">{item.summary}</p>
                          </div>
                        )}

                        <Separator />

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor={`payment-${item.id_processed}`}>Payment</Label>
                            {isEditing ? (
                              <Textarea
                                id={`payment-${item.id_processed}`}
                                value={editData.payment || ""}
                                onChange={(e) => setEditData({ ...editData, payment: e.target.value })}
                                rows={4}
                                className="resize-none"
                              />
                            ) : (
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {item.payment || "N/A"}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`technical-${item.id_processed}`}>Technical</Label>
                            {isEditing ? (
                              <Textarea
                                id={`technical-${item.id_processed}`}
                                value={editData.technical || ""}
                                onChange={(e) => setEditData({ ...editData, technical: e.target.value })}
                                rows={4}
                                className="resize-none"
                              />
                            ) : (
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {item.technical || "N/A"}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`commercial-${item.id_processed}`}>Commercial</Label>
                            {isEditing ? (
                              <Textarea
                                id={`commercial-${item.id_processed}`}
                                value={editData.commercial || ""}
                                onChange={(e) => setEditData({ ...editData, commercial: e.target.value })}
                                rows={4}
                                className="resize-none"
                              />
                            ) : (
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {item.commercial || "N/A"}
                              </p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`risk-${item.id_processed}`}>Risk</Label>
                            {isEditing ? (
                              <Textarea
                                id={`risk-${item.id_processed}`}
                                value={editData.risk || ""}
                                onChange={(e) => setEditData({ ...editData, risk: e.target.value })}
                                rows={4}
                                className="resize-none"
                              />
                            ) : (
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{item.risk || "N/A"}</p>
                            )}
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor={`legal-${item.id_processed}`}>Legal</Label>
                            {isEditing ? (
                              <Textarea
                                id={`legal-${item.id_processed}`}
                                value={editData.legal || ""}
                                onChange={(e) => setEditData({ ...editData, legal: e.target.value })}
                                rows={4}
                                className="resize-none"
                              />
                            ) : (
                              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{item.legal || "N/A"}</p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Database className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No results found</h3>
                <p className="text-sm text-muted-foreground">
                  {allData.length === 0
                    ? "No data available. Click Refresh to load data from the backend."
                    : `No records found for phase ${selectedPhase}`}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  )
}
