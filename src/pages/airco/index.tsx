import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate, useParams } from 'react-router'
import SiteFooter from '@/components/shared/site-footer'
import { useGoToSection } from '@/hooks/use-go-to-section'
import { listAircos } from '@/lib/api/aircos'
import AircoGrid from './components/airco-grid'
import SectionTitle from './components/section-title'
import ConsumptionForm from './components/consumption-form'
import AircoHome from './components/airco-home'
import PowerForm from './components/power-form'
import SavingsDock from './components/savings-dock'
import SavingsPanel from './components/savings-panel'
import {
  applyCapacity,
  calculateRequiredPower,
  maxCoolingKw,
  POWER_DEFAULTS,
} from './lib/power'
import { SAVINGS_DEFAULTS, calculateSavings } from './lib/savings'
import {
  AIRCO_SECTIONS,
  AIRCO_TOPIC,
  defaultSectionForTopic,
  topicSectionPath,
} from '@/lib/topics'
import { useUnsavedChanges } from '@/providers/unsaved-changes'

export default function AircoPage() {
  const { section } = useParams()
  const { setDirty } = useUnsavedChanges()
  const goToSection = useGoToSection()
  const [areaM2, setAreaM2] = useState<number | null>(null)
  const [heightM, setHeightM] = useState(POWER_DEFAULTS.heightM)
  const [heatingSharePct, setHeatingSharePct] = useState(
    POWER_DEFAULTS.heatingSharePct,
  )
  const [yearlyGas, setYearlyGas] = useState(SAVINGS_DEFAULTS.yearlyGasM3)
  const [gasPrice, setGasPrice] = useState(SAVINGS_DEFAULTS.gasPriceEur)
  const [elecPrice, setElecPrice] = useState(SAVINGS_DEFAULTS.elecPriceEur)
  const [hasAdjustedConsumption, setHasAdjustedConsumption] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const {
    data: aircos = [],
    isLoading: aircosLoading,
    isError: aircosError,
    error: aircosFetchError,
  } = useQuery({
    queryKey: ['aircos'],
    queryFn: () => listAircos(),
  })

  useEffect(() => {
    const dirty =
      areaM2 != null ||
      selectedId != null ||
      hasAdjustedConsumption ||
      heightM !== POWER_DEFAULTS.heightM ||
      heatingSharePct !== POWER_DEFAULTS.heatingSharePct
    setDirty(dirty)
    return () => setDirty(false)
  }, [
    areaM2,
    selectedId,
    hasAdjustedConsumption,
    heightM,
    heatingSharePct,
    setDirty,
  ])

  const power = useMemo(
    () =>
      calculateRequiredPower({
        areaM2,
        heightM,
        heatingSharePct,
      }),
    [areaM2, heightM, heatingSharePct],
  )

  useEffect(() => {
    if (!selectedId || power == null) return
    const selectedAirco = aircos.find((airco) => airco.id === selectedId)
    if (selectedAirco && maxCoolingKw(selectedAirco) < power.requiredKw) {
      setSelectedId(null)
    }
  }, [aircos, power, selectedId])

  const markAdjusted = () => setHasAdjustedConsumption(true)

  const handleYearlyGasChange = (value: number) => {
    setYearlyGas(value)
    markAdjusted()
  }

  const handleGasPriceChange = (value: number) => {
    setGasPrice(value)
    markAdjusted()
  }

  const handleElecPriceChange = (value: number) => {
    setElecPrice(value)
    markAdjusted()
  }

  const selected = aircos.find((airco) => airco.id === selectedId) ?? null
  const sized = selected
    ? applyCapacity(selected, power?.requiredKw ?? null)
    : null
  const savings = sized
    ? calculateSavings({
        yearlyGasM3: yearlyGas,
        gasPriceEur: gasPrice,
        elecPriceEur: elecPrice,
        heatingSharePct,
        scop: sized.scop,
      })
    : null

  if (
    !section ||
    !AIRCO_SECTIONS.includes(section as (typeof AIRCO_SECTIONS)[number])
  ) {
    return (
      <Navigate
        to={topicSectionPath(AIRCO_TOPIC, defaultSectionForTopic(AIRCO_TOPIC))}
        replace
      />
    )
  }

  return (
    <div id="top" className="flex h-full min-h-0 flex-col">
      <div id="page-scroll" className="min-h-0 flex-1 overflow-y-auto">
        <AircoHome />
        <PowerForm
          areaM2={areaM2}
          heightM={heightM}
          heatingSharePct={heatingSharePct}
          result={power}
          onAreaChange={setAreaM2}
          onHeightChange={setHeightM}
          onHeatingShareChange={setHeatingSharePct}
          onViewAircos={() => {
            setSelectedId(null)
            goToSection('modellen')
          }}
        />
        {aircosLoading ? (
          <section
            id="modellen"
            className="hero-bg page-block relative mx-2 mt-4 scroll-mt-4 overflow-hidden rounded-3xl px-4 py-8 sm:mx-4 sm:mt-6 sm:px-6 sm:py-12"
          >
            <p className="text-sm font-medium tracking-[0.2em] text-orange-500 uppercase sm:text-base">
              Stap 2
            </p>
            <SectionTitle
              section="modellen"
              className="mt-2 font-display text-3xl text-ink sm:text-4xl"
            >
              Kies een airco
            </SectionTitle>
            <p className="mt-3 text-center text-sm text-slate-600">Modellen laden…</p>
          </section>
        ) : aircosError ? (
          <section
            id="modellen"
            className="hero-bg page-block relative mx-2 mt-4 scroll-mt-4 overflow-hidden rounded-3xl px-4 py-8 sm:mx-4 sm:mt-6 sm:px-6 sm:py-12"
          >
            <p className="text-sm font-medium tracking-[0.2em] text-orange-500 uppercase sm:text-base">
              Stap 2
            </p>
            <SectionTitle
              section="modellen"
              className="mt-2 font-display text-3xl text-ink sm:text-4xl"
            >
              Kies een airco
            </SectionTitle>
            <p className="mt-3 text-center text-sm text-red-700">
              {aircosFetchError instanceof Error
                ? aircosFetchError.message
                : 'Kon aircos niet ophalen.'}
            </p>
          </section>
        ) : (
          <AircoGrid
            aircos={aircos}
            selectedId={selectedId}
            requiredKw={power?.requiredKw ?? null}
            onSelect={setSelectedId}
          />
        )}
        <ConsumptionForm
          yearlyGas={yearlyGas}
          gasPrice={gasPrice}
          elecPrice={elecPrice}
          airco={sized}
          onYearlyGasChange={handleYearlyGasChange}
          onGasPriceChange={handleGasPriceChange}
          onElecPriceChange={handleElecPriceChange}
        />
        <SavingsPanel
          airco={sized}
          savings={savings}
          requiredKw={power?.requiredKw ?? null}
          areaM2={areaM2}
          heightM={heightM}
          heatingSharePct={heatingSharePct}
          gasPrice={gasPrice}
          elecPrice={elecPrice}
          yearlyGas={yearlyGas}
        />
        <SiteFooter />
      </div>
      <SavingsDock
        airco={sized}
        savings={savings}
        visible={hasAdjustedConsumption || selectedId != null}
      />
    </div>
  )
}
