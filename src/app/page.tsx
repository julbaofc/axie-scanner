'use client'

import { useState, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Loader2, Download, Search, AlertCircle, CheckCircle2, XCircle, Trash2, Filter, X } from 'lucide-react'

interface ProcessedAxie {
  id: string
  name: string
  image: string
  type: string
  typeEn: string
  stage: number
  hp: number | null
  speed: number | null
  skill: number | null
  morale: number | null
  boca: string
  olhos: string
  orelhas: string
  chifre: string
  costas: string
  rabo: string
  bocaId: string
  olhosId: string
  orelhasId: string
  chifreId: string
  costasId: string
  raboId: string
  accountAddress?: string
}

interface AccountResult {
  address: string
  totalAxies: number
  axies: ProcessedAxie[]
  success: boolean
  error?: string
}

interface ApiResponse {
  results: AccountResult[]
}

interface Filters {
  tipo: string
  parte: string
  valorParte: string
  mostrarDuplicados: boolean
}

export default function AxieScanner() {
  const [addresses, setAddresses] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<AccountResult[]>([])
  const [error, setError] = useState('')
  const [filters, setFilters] = useState<Filters>({
    tipo: '',
    parte: '',
    valorParte: '',
    mostrarDuplicados: false
  })
  const [showFilters, setShowFilters] = useState(false)

  const handleSearch = useCallback(async () => {
    const addressList = addresses
      .split('\n')
      .map(addr => addr.trim())
      .filter(addr => addr.length > 0)

    if (addressList.length === 0) {
      setError('Por favor, insira pelo menos um endereço Ronin')
      return
    }

    setLoading(true)
    setError('')
    setResults([])

    try {
      const response = await fetch('/api/axies', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ addresses: addressList }),
      })

      const data: ApiResponse = await response.json()

      if (!response.ok) {
        throw new Error(data.results?.[0]?.error || 'Erro ao buscar dados')
      }

      setResults(data.results || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido')
    } finally {
      setLoading(false)
    }
  }, [addresses])

  const handleClear = useCallback(() => {
    setAddresses('')
    setResults([])
    setError('')
    setFilters({
      tipo: '',
      parte: '',
      valorParte: '',
      mostrarDuplicados: false
    })
  }, [])

  const handleClearFilters = useCallback(() => {
    setFilters({
      tipo: '',
      parte: '',
      valorParte: '',
      mostrarDuplicados: false
    })
  }, [])

  // Get all axies from all accounts
  const allAxies = useMemo(() => {
    const axies: (ProcessedAxie & { accountAddress: string })[] = []
    results.forEach(account => {
      if (account.success && account.axies.length > 0) {
        account.axies.forEach(axie => {
          axies.push({ ...axie, accountAddress: account.address })
        })
      }
    })
    return axies
  }, [results])

  // Get unique values for filters
  const uniqueTypes = useMemo(() => {
    return [...new Set(allAxies.map(a => a.typeEn))].sort()
  }, [allAxies])

  const uniquePartValues = useMemo(() => {
    if (!filters.parte) return []
    const partKey = filters.parte.toLowerCase() as keyof ProcessedAxie
    return [...new Set(allAxies.map(a => a[partKey] as string).filter(v => v && v !== '-'))].sort()
  }, [allAxies, filters.parte])

  // Find duplicate parts
  const duplicateParts = useMemo(() => {
    const duplicates: Record<string, string[]> = {}
    const partKeys = ['boca', 'olhos', 'orelhas', 'chifre', 'costas', 'rabo'] as const

    partKeys.forEach(partKey => {
      const partValues = allAxies.map(a => a[partKey]).filter(v => v && v !== '-')
      const counts: Record<string, number> = {}
      partValues.forEach(v => {
        counts[v] = (counts[v] || 0) + 1
      })
      const dupValues = Object.entries(counts)
        .filter(([_, count]) => count > 1)
        .map(([value]) => value)
      if (dupValues.length > 0) {
        duplicates[partKey] = dupValues
      }
    })

    return duplicates
  }, [allAxies])

  // Filtered axies
  const filteredAxies = useMemo(() => {
    let filtered = allAxies

    if (filters.tipo) {
      filtered = filtered.filter(a => a.typeEn === filters.tipo)
    }

    if (filters.parte && filters.valorParte) {
      const partKey = filters.parte.toLowerCase() as keyof ProcessedAxie
      filtered = filtered.filter(a => a[partKey] === filters.valorParte)
    }

    if (filters.mostrarDuplicados) {
      filtered = filtered.filter(axie => {
        return Object.entries(duplicateParts).some(([partKey, dupValues]) => {
          const partValue = axie[partKey as keyof ProcessedAxie] as string
          return dupValues.includes(partValue)
        })
      })
    }

    return filtered
  }, [allAxies, filters, duplicateParts])

  // Group axies by duplicate parts
  const groupedByDuplicateParts = useMemo(() => {
    if (!filters.mostrarDuplicados) return null

    const groups: Record<string, { parte: string; valor: string; axies: typeof allAxies }> = {}
    const partKeys = ['boca', 'olhos', 'orelhas', 'chifre', 'costas', 'rabo'] as const

    partKeys.forEach(partKey => {
      if (duplicateParts[partKey]) {
        duplicateParts[partKey].forEach(value => {
          const matchingAxies = filteredAxies.filter(a => a[partKey] === value)
          if (matchingAxies.length > 1) {
            groups[`${partKey}-${value}`] = {
              parte: partKey.charAt(0).toUpperCase() + partKey.slice(1),
              valor: value,
              axies: matchingAxies
            }
          }
        })
      }
    })

    return groups
  }, [filteredAxies, filters.mostrarDuplicados, duplicateParts])

  const exportToCSV = useCallback(() => {
    if (filteredAxies.length === 0) return

    const headers = ['Conta Ronin', 'Axie ID', 'Nome', 'Tipo', 'HP', 'Speed', 'Skill', 'Morale', 'Boca', 'Olhos', 'Orelhas', 'Chifre', 'Costas', 'Rabo']
    const rows = filteredAxies.map(axie => [
      axie.accountAddress,
      axie.id,
      axie.name || '',
      axie.type,
      axie.hp || '',
      axie.speed || '',
      axie.skill || '',
      axie.morale || '',
      axie.boca,
      axie.olhos,
      axie.orelhas,
      axie.chifre,
      axie.costas,
      axie.rabo
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `axies_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }, [filteredAxies])

  const exportToJSON = useCallback(() => {
    if (filteredAxies.length === 0) return

    const exportData = filteredAxies.map(axie => ({
      contaRonin: axie.accountAddress,
      id: axie.id,
      nome: axie.name,
      tipo: axie.type,
      stats: {
        hp: axie.hp,
        speed: axie.speed,
        skill: axie.skill,
        morale: axie.morale
      },
      partes: {
        boca: axie.boca,
        olhos: axie.olhos,
        orelhas: axie.orelhas,
        chifre: axie.chifre,
        costas: axie.costas,
        rabo: axie.rabo
      }
    }))

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `axies_${new Date().toISOString().split('T')[0]}.json`
    link.click()
  }, [filteredAxies])

  const totalAxies = results.reduce((sum, acc) => sum + (acc.success ? acc.totalAxies : 0), 0)
  const successAccounts = results.filter(acc => acc.success).length

  const getTypeColor = (typeEn: string) => {
    const colors: Record<string, string> = {
      'Plant': 'border-green-500 text-green-400',
      'Aquatic': 'border-blue-500 text-blue-400',
      'Beast': 'border-orange-500 text-orange-400',
      'Bird': 'border-yellow-500 text-yellow-400',
      'Bug': 'border-red-500 text-red-400',
      'Dusk': 'border-purple-500 text-purple-400',
      'Dawn': 'border-pink-500 text-pink-400',
      'Mech': 'border-gray-400 text-gray-300',
      'Reptile': 'border-teal-500 text-teal-400'
    }
    return colors[typeEn] || ''
  }

  const isPartDuplicate = (partKey: string, value: string) => {
    return filters.mostrarDuplicados && duplicateParts[partKey]?.includes(value)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            🎮 Axie Infinity Scanner
          </h1>
          <p className="text-purple-200 text-sm md:text-base">
            Escaneie múltiplas contas Ronin e extraia informações dos Axies (Origins)
          </p>
        </div>

        {/* Input Card */}
        <Card className="bg-slate-800/50 border-purple-500/30 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-white">Endereços Ronin</CardTitle>
            <CardDescription className="text-purple-200">
              Insira um endereço por linha. Formatos aceitos: <code className="bg-slate-700 px-1 rounded">0x...</code> ou <code className="bg-slate-700 px-1 rounded">ronin:...</code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="0x7e10c82c2eec58c06aa3212761f18b6de07c6552
ronin:7e10c82c2eec58c06aa3212761f18b6de07c6552
..."
              value={addresses}
              onChange={(e) => setAddresses(e.target.value)}
              className="min-h-[120px] bg-slate-900/50 border-purple-500/30 text-white placeholder:text-slate-500 font-mono text-sm"
            />
            {error && (
              <Alert variant="destructive" className="bg-red-900/30 border-red-500/50">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <div className="flex gap-3 flex-wrap">
              <Button
                onClick={handleSearch}
                disabled={loading || !addresses.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Buscando...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Buscar Axies
                  </>
                )}
              </Button>
              <Button
                onClick={handleClear}
                variant="outline"
                className="border-red-500/30 text-red-300 hover:bg-red-800/30"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Limpar Tudo
              </Button>
              {results.length > 0 && (
                <>
                  <Button
                    onClick={exportToCSV}
                    variant="outline"
                    className="border-purple-500/30 text-purple-200 hover:bg-purple-800/30"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    CSV
                  </Button>
                  <Button
                    onClick={exportToJSON}
                    variant="outline"
                    className="border-purple-500/30 text-purple-200 hover:bg-purple-800/30"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    JSON
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        {results.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-slate-800/50 border-purple-500/30">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-white">{results.length}</div>
                <div className="text-sm text-purple-200">Contas Verificadas</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/50 border-green-500/30">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-green-400">{successAccounts}</div>
                <div className="text-sm text-green-200">Contas Válidas</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/50 border-purple-500/30">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-white">{filteredAxies.length}/{totalAxies}</div>
                <div className="text-sm text-purple-200">Axies Exibidos</div>
              </CardContent>
            </Card>
            <Card className="bg-slate-800/50 border-red-500/30">
              <CardContent className="pt-4">
                <div className="text-2xl font-bold text-red-400">{results.length - successAccounts}</div>
                <div className="text-sm text-red-200">Contas com Erro</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Filters */}
        {results.length > 0 && (
          <Card className="bg-slate-800/50 border-purple-500/30 backdrop-blur">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-lg flex items-center gap-2">
                  <Filter className="h-5 w-5" />
                  Filtros
                </CardTitle>
                <div className="flex gap-2">
                  {(filters.tipo || filters.parte || filters.valorParte || filters.mostrarDuplicados) && (
                    <Button
                      onClick={handleClearFilters}
                      variant="ghost"
                      size="sm"
                      className="text-purple-300 hover:text-white"
                    >
                      <X className="mr-1 h-4 w-4" />
                      Limpar
                    </Button>
                  )}
                  <Button
                    onClick={() => setShowFilters(!showFilters)}
                    variant="ghost"
                    size="sm"
                    className="text-purple-300 hover:text-white"
                  >
                    {showFilters ? 'Ocultar' : 'Mostrar'}
                  </Button>
                </div>
              </div>
            </CardHeader>
            {showFilters && (
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Filter by Type */}
                  <div className="space-y-2">
                    <Label className="text-purple-200">Tipo de Axie</Label>
                    <Select
                      value={filters.tipo}
                      onValueChange={(value) => setFilters({ ...filters, tipo: value === 'all' ? '' : value })}
                    >
                      <SelectTrigger className="bg-slate-900/50 border-purple-500/30 text-white">
                        <SelectValue placeholder="Todos os tipos" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-purple-500/30">
                        <SelectItem value="all">Todos os tipos</SelectItem>
                        {uniqueTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filter by Part */}
                  <div className="space-y-2">
                    <Label className="text-purple-200">Parte</Label>
                    <Select
                      value={filters.parte}
                      onValueChange={(value) => setFilters({ ...filters, parte: value === 'all' ? '' : value, valorParte: '' })}
                    >
                      <SelectTrigger className="bg-slate-900/50 border-purple-500/30 text-white">
                        <SelectValue placeholder="Selecionar parte" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-purple-500/30">
                        <SelectItem value="all">Todas as partes</SelectItem>
                        <SelectItem value="boca">Boca</SelectItem>
                        <SelectItem value="olhos">Olhos</SelectItem>
                        <SelectItem value="orelhas">Orelhas</SelectItem>
                        <SelectItem value="chifre">Chifre</SelectItem>
                        <SelectItem value="costas">Costas</SelectItem>
                        <SelectItem value="rabo">Rabo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Filter by Part Value */}
                  <div className="space-y-2">
                    <Label className="text-purple-200">Nome da Parte</Label>
                    <Select
                      value={filters.valorParte}
                      onValueChange={(value) => setFilters({ ...filters, valorParte: value === 'all' ? '' : value })}
                      disabled={!filters.parte}
                    >
                      <SelectTrigger className="bg-slate-900/50 border-purple-500/30 text-white">
                        <SelectValue placeholder={filters.parte ? "Selecionar valor" : "Selecione uma parte"} />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-purple-500/30 max-h-[200px]">
                        <SelectItem value="all">Todos os valores</SelectItem>
                        {uniquePartValues.map(value => (
                          <SelectItem key={value} value={value}>{value}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Show Duplicates */}
                  <div className="space-y-2">
                    <Label className="text-purple-200">Duplicados</Label>
                    <Button
                      onClick={() => setFilters({ ...filters, mostrarDuplicados: !filters.mostrarDuplicados })}
                      variant={filters.mostrarDuplicados ? "default" : "outline"}
                      className={`w-full ${filters.mostrarDuplicados ? 'bg-yellow-600 hover:bg-yellow-700' : 'border-purple-500/30 text-purple-200 hover:bg-purple-800/30'}`}
                    >
                      {filters.mostrarDuplicados ? '✓ Mostrando Duplicados' : 'Mostrar Duplicados'}
                    </Button>
                  </div>
                </div>

                {/* Quick Filters for Duplicate Parts */}
                {Object.keys(duplicateParts).length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-purple-500/20">
                    <span className="text-purple-300 text-sm">Partes duplicadas:</span>
                    {Object.entries(duplicateParts).map(([partKey, values]) => (
                      values.map(value => (
                        <Badge
                          key={`${partKey}-${value}`}
                          variant="outline"
                          className="cursor-pointer border-yellow-500/50 text-yellow-300 hover:bg-yellow-500/20"
                          onClick={() => setFilters({ ...filters, parte: partKey, valorParte: value, mostrarDuplicados: true })}
                        >
                          {partKey}: {value} ({allAxies.filter(a => a[partKey as keyof ProcessedAxie] === value).length}x)
                        </Badge>
                      ))
                    ))}
                  </div>
                )}
              </CardContent>
            )}
          </Card>
        )}

        {/* Results */}
        {results.length > 0 && (
          <Tabs defaultValue="table" className="w-full">
            <TabsList className="bg-slate-800/50 border border-purple-500/30">
              <TabsTrigger value="table" className="data-[state=active]:bg-purple-600 text-purple-200">
                📋 Tabela Geral ({filteredAxies.length})
              </TabsTrigger>
              <TabsTrigger value="duplicates" className="data-[state=active]:bg-purple-600 text-purple-200">
                🔍 Partes Iguais
              </TabsTrigger>
              <TabsTrigger value="byAccount" className="data-[state=active]:bg-purple-600 text-purple-200">
                📁 Por Conta
              </TabsTrigger>
            </TabsList>

            <TabsContent value="table" className="mt-4">
              <Card className="bg-slate-800/50 border-purple-500/30 backdrop-blur overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-white">Todos os Axies {filteredAxies.length !== allAxies.length && `(Filtrados: ${filteredAxies.length}/${allAxies.length})`}</CardTitle>
                  <CardDescription className="text-purple-200">
                    {filters.mostrarDuplicados && 'Partes duplicadas destacadas em amarelo'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-purple-500/30 hover:bg-slate-700/30">
                          <TableHead className="text-purple-200 font-semibold">Conta</TableHead>
                          <TableHead className="text-purple-200 font-semibold">ID</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Tipo</TableHead>
                          <TableHead className="text-purple-200 font-semibold">HP</TableHead>
                          <TableHead className="text-purple-200 font-semibold">SPD</TableHead>
                          <TableHead className="text-purple-200 font-semibold">SKL</TableHead>
                          <TableHead className="text-purple-200 font-semibold">MOR</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Boca</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Olhos</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Orelhas</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Chifre</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Costas</TableHead>
                          <TableHead className="text-purple-200 font-semibold">Rabo</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredAxies.map((axie, idx) => (
                          <TableRow
                            key={`${axie.accountAddress}-${axie.id}`}
                            className="border-purple-500/20 hover:bg-slate-700/30"
                          >
                            <TableCell className="font-mono text-xs text-purple-300">
                              {idx === 0 || filteredAxies[idx - 1]?.accountAddress !== axie.accountAddress ? (
                                <span className="flex items-center gap-1">
                                  <CheckCircle2 className="h-3 w-3 text-green-400" />
                                  {axie.accountAddress!.slice(0, 10)}...{axie.accountAddress!.slice(-6)}
                                </span>
                              ) : (
                                <span className="text-slate-600">↳</span>
                              )}
                            </TableCell>
                            <TableCell className="font-mono text-white">{axie.id}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className={getTypeColor(axie.typeEn)}>
                                {axie.type}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-slate-300 text-sm">{axie.hp || '-'}</TableCell>
                            <TableCell className="text-slate-300 text-sm">{axie.speed || '-'}</TableCell>
                            <TableCell className="text-slate-300 text-sm">{axie.skill || '-'}</TableCell>
                            <TableCell className="text-slate-300 text-sm">{axie.morale || '-'}</TableCell>
                            <TableCell className={`text-sm ${isPartDuplicate('boca', axie.boca) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                              {axie.boca}
                            </TableCell>
                            <TableCell className={`text-sm ${isPartDuplicate('olhos', axie.olhos) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                              {axie.olhos}
                            </TableCell>
                            <TableCell className={`text-sm ${isPartDuplicate('orelhas', axie.orelhas) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                              {axie.orelhas}
                            </TableCell>
                            <TableCell className={`text-sm ${isPartDuplicate('chifre', axie.chifre) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                              {axie.chifre}
                            </TableCell>
                            <TableCell className={`text-sm ${isPartDuplicate('costas', axie.costas) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                              {axie.costas}
                            </TableCell>
                            <TableCell className={`text-sm ${isPartDuplicate('rabo', axie.rabo) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                              {axie.rabo}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="duplicates" className="mt-4 space-y-4">
              {groupedByDuplicateParts && Object.keys(groupedByDuplicateParts).length > 0 ? (
                Object.entries(groupedByDuplicateParts).map(([key, group]) => (
                  <Card key={key} className="bg-slate-800/50 border-yellow-500/30 backdrop-blur">
                    <CardHeader>
                      <CardTitle className="text-white flex items-center gap-2">
                        <Badge variant="outline" className="border-yellow-500 text-yellow-300">
                          {group.parte}
                        </Badge>
                        <span className="text-yellow-300">{group.valor}</span>
                        <Badge variant="secondary" className="bg-yellow-500/20 text-yellow-300">
                          {group.axies.length} Axies
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="border-purple-500/30">
                              <TableHead className="text-purple-200">Conta</TableHead>
                              <TableHead className="text-purple-200">ID</TableHead>
                              <TableHead className="text-purple-200">Tipo</TableHead>
                              <TableHead className="text-purple-200">Boca</TableHead>
                              <TableHead className="text-purple-200">Olhos</TableHead>
                              <TableHead className="text-purple-200">Orelhas</TableHead>
                              <TableHead className="text-purple-200">Chifre</TableHead>
                              <TableHead className="text-purple-200">Costas</TableHead>
                              <TableHead className="text-purple-200">Rabo</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {group.axies.map((axie) => (
                              <TableRow key={axie.id} className="border-purple-500/20 hover:bg-slate-700/30">
                                <TableCell className="font-mono text-xs text-purple-300">
                                  {axie.accountAddress!.slice(0, 10)}...{axie.accountAddress!.slice(-6)}
                                </TableCell>
                                <TableCell className="font-mono text-white">{axie.id}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className={getTypeColor(axie.typeEn)}>
                                    {axie.type}
                                  </Badge>
                                </TableCell>
                                <TableCell className={`text-sm ${axie.boca === group.valor ? 'text-yellow-300 font-semibold bg-yellow-500/20 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.boca}
                                </TableCell>
                                <TableCell className={`text-sm ${axie.olhos === group.valor ? 'text-yellow-300 font-semibold bg-yellow-500/20 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.olhos}
                                </TableCell>
                                <TableCell className={`text-sm ${axie.orelhas === group.valor ? 'text-yellow-300 font-semibold bg-yellow-500/20 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.orelhas}
                                </TableCell>
                                <TableCell className={`text-sm ${axie.chifre === group.valor ? 'text-yellow-300 font-semibold bg-yellow-500/20 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.chifre}
                                </TableCell>
                                <TableCell className={`text-sm ${axie.costas === group.valor ? 'text-yellow-300 font-semibold bg-yellow-500/20 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.costas}
                                </TableCell>
                                <TableCell className={`text-sm ${axie.rabo === group.valor ? 'text-yellow-300 font-semibold bg-yellow-500/20 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.rabo}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="bg-slate-800/50 border-purple-500/30">
                  <CardContent className="pt-6 text-center">
                    <p className="text-purple-200">
                      Ative o filtro &quot;Mostrar Duplicados&quot; para ver partes iguais.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="byAccount" className="mt-4 space-y-4">
              {results.map((account) => (
                <Card
                  key={account.address}
                  className={`bg-slate-800/50 backdrop-blur ${
                    account.success ? 'border-purple-500/30' : 'border-red-500/30'
                  }`}
                >
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-white flex items-center gap-2">
                        {account.success ? (
                          <CheckCircle2 className="h-5 w-5 text-green-400" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-400" />
                        )}
                        <span className="font-mono text-sm">
                          {account.address.slice(0, 10)}...{account.address.slice(-8)}
                        </span>
                      </CardTitle>
                      <CardDescription className="text-purple-200">
                        {account.success
                          ? `${account.totalAxies} Axie${account.totalAxies !== 1 ? 's' : ''} encontrado${account.totalAxies !== 1 ? 's' : ''}`
                          : `Erro: ${account.error}`}
                      </CardDescription>
                    </div>
                    {account.success && (
                      <Badge variant="outline" className="border-green-500 text-green-400">
                        ✓ Válida
                      </Badge>
                    )}
                  </CardHeader>
                  {account.success && account.axies.length > 0 && (
                    <CardContent>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow className="border-purple-500/30 hover:bg-slate-700/30">
                              <TableHead className="text-purple-200">ID</TableHead>
                              <TableHead className="text-purple-200">Tipo</TableHead>
                              <TableHead className="text-purple-200">HP</TableHead>
                              <TableHead className="text-purple-200">SPD</TableHead>
                              <TableHead className="text-purple-200">SKL</TableHead>
                              <TableHead className="text-purple-200">MOR</TableHead>
                              <TableHead className="text-purple-200">Boca</TableHead>
                              <TableHead className="text-purple-200">Olhos</TableHead>
                              <TableHead className="text-purple-200">Orelhas</TableHead>
                              <TableHead className="text-purple-200">Chifre</TableHead>
                              <TableHead className="text-purple-200">Costas</TableHead>
                              <TableHead className="text-purple-200">Rabo</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {account.axies.map((axie) => (
                              <TableRow
                                key={axie.id}
                                className="border-purple-500/20 hover:bg-slate-700/30"
                              >
                                <TableCell className="font-mono text-white">{axie.id}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className={getTypeColor(axie.typeEn)}>
                                    {axie.type}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-slate-300 text-sm">{axie.hp || '-'}</TableCell>
                                <TableCell className="text-slate-300 text-sm">{axie.speed || '-'}</TableCell>
                                <TableCell className="text-slate-300 text-sm">{axie.skill || '-'}</TableCell>
                                <TableCell className="text-slate-300 text-sm">{axie.morale || '-'}</TableCell>
                                <TableCell className={`text-sm ${isPartDuplicate('boca', axie.boca) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.boca}
                                </TableCell>
                                <TableCell className={`text-sm ${isPartDuplicate('olhos', axie.olhos) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.olhos}
                                </TableCell>
                                <TableCell className={`text-sm ${isPartDuplicate('orelhas', axie.orelhas) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.orelhas}
                                </TableCell>
                                <TableCell className={`text-sm ${isPartDuplicate('chifre', axie.chifre) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.chifre}
                                </TableCell>
                                <TableCell className={`text-sm ${isPartDuplicate('costas', axie.costas) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.costas}
                                </TableCell>
                                <TableCell className={`text-sm ${isPartDuplicate('rabo', axie.rabo) ? 'text-yellow-300 font-semibold bg-yellow-500/10 rounded px-1' : 'text-slate-300'}`}>
                                  {axie.rabo}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        )}

        {/* Instructions */}
        <Card className="bg-slate-800/30 border-purple-500/20">
          <CardHeader>
            <CardTitle className="text-white text-lg">📖 Como Usar</CardTitle>
          </CardHeader>
          <CardContent className="text-purple-200 text-sm space-y-2">
            <p>1. Cole os endereços Ronin das contas que deseja escanear (um por linha)</p>
            <p>2. Clique em &quot;Buscar Axies&quot; para escanear todas as contas</p>
            <p>3. Use os <strong>Filtros</strong> para encontrar Axies por tipo ou partes específicas</p>
            <p>4. A aba <strong>&quot;Partes Iguais&quot;</strong> mostra grupos de Axies com a mesma parte</p>
            <p>5. Partes duplicadas são destacadas em <span className="text-yellow-300">amarelo</span></p>
            <p>6. Exporte para CSV ou JSON para usar em outras ferramentas</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
