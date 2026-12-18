import { useCallback, useEffect, useState } from 'react'
import TopBar from '../components/TopBar/TopBar'
import Header from '../components/Header/Header'
import HeroSlider from '../components/HeroSlider/HeroSlider'
import QuickApply from '../components/QuickApply/QuickApply'
import LoanProducts from '../components/LoanProducts/LoanProducts'
import EmiCalculator from '../components/EmiCalculator/EmiCalculator'
import WhyChooseUs from '../components/WhyChooseUs/WhyChooseUs'
import About from '../components/About/About'
import Achievements from '../components/Achievements/Achievements'
import CustomerReviews from '../components/CustomerReviews/CustomerReviews'
import Referral from '../components/Referral/Referral'
import Payment from '../components/Payment/Payment'
import Faq from '../components/Faq/Faq'
import Footer from '../components/Footer/Footer'
import WhatsAppButton from '../components/WhatsAppButton/WhatsAppButton'
import BackToTop from '../components/BackToTop/BackToTop'
import useReveal from '../hooks/useReveal'
import { company } from '../data/company'

const noop = () => {}

export default function Home() {
  const [selectedLoan, setSelectedLoan] = useState('')
  const [referralTab, setReferralTab] = useState('refer')

  const handleApply = useCallback((loanId) => {
    if (loanId) setSelectedLoan(loanId)
    document.getElementById('quick-apply')?.scrollIntoView({ behavior: 'smooth' })
    setTimeout(() => document.getElementById('qa-name')?.focus({ preventScroll: true }), 600)
  }, [])

  useReveal()

  useEffect(() => {
    document.title = `${company.name} | Loans, Credit Cards & More`
  }, [])

  return (
    <>
      <TopBar onOpenModal={noop} />
      <Header onOpenModal={noop} onReferralTab={setReferralTab} onApply={() => handleApply()} />

      <main>
        <HeroSlider onApply={handleApply} />
        <QuickApply selectedLoan={selectedLoan} onLoanChange={setSelectedLoan} />
        <LoanProducts onApply={handleApply} />
        <EmiCalculator onApply={handleApply} />
        <WhyChooseUs />
        <About />
        <Achievements />
        <CustomerReviews />
        <Referral tab={referralTab} onTabChange={setReferralTab} />
        <Payment />
        <Faq />
      </main>

      <Footer onOpenModal={noop} />
      <WhatsAppButton />
      <BackToTop />
    </>
  )
}
