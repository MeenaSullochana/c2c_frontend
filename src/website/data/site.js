import {
  FaBolt,
  FaFileAlt,
  FaPercent,
  FaShieldAlt,
  FaDoorOpen,
  FaHeadset,
  FaUsers,
  FaRupeeSign,
  FaBuilding,
  FaHandshake,
  FaTrophy,
  FaAward,
  FaMedal,
  FaUserFriends,
  FaFileSignature,
  FaGift,
  FaUniversity,
  FaCreditCard,
  FaMoneyCheckAlt,
} from 'react-icons/fa'
import { SiGooglepay, SiPhonepe, SiPaytm } from 'react-icons/si'
import bannerPersonalLoan from '../assets/images/banner-personal-loan.png'
import bannerBusinessLoan from '../assets/images/banner-business-loan.png'
import bannerCreditCard from '../assets/images/banner-credit-card.png'
import bannerPersonalLoanMobile from '../assets/images/banner-personal-loan-mobile.png'
import bannerBusinessLoanMobile from '../assets/images/banner-business-loan-mobile.png'
import bannerCreditCardMobile from '../assets/images/banner-credit-card-mobile.png'
import logoHdfc from '../assets/images/banks/hdfc.svg'
import logoIcici from '../assets/images/banks/icici.svg'
import logoAxis from '../assets/images/banks/axis.svg'
import logoKotak from '../assets/images/banks/kotak.svg'
import logoSbi from '../assets/images/banks/sbi.svg'
import logoBajaj from '../assets/images/banks/bajaj.svg'

export const heroSlides = [
  {
    id: 1,
    loanId: 'pl',
    image: bannerPersonalLoan,
    mobileImage: bannerPersonalLoanMobile,
    alt: 'Money Zone Personal Loan – quick approval, attractive interest rates, minimal documentation, flexible repayment',
  },
  {
    id: 2,
    loanId: 'bl',
    image: bannerBusinessLoan,
    mobileImage: bannerBusinessLoanMobile,
    alt: 'Money Zone Business Loan – fuel your business growth with easy finance',
  },
  {
    id: 3,
    loanId: 'cc',
    image: bannerCreditCard,
    mobileImage: bannerCreditCardMobile,
    alt: 'Money Zone Credit Card – wide acceptance, exciting rewards, exclusive offers, easy EMI options',
  },
]

export const heroLinks = [
  { href: '#loans', label: 'Our Loans' },
  { href: '#emi-calculator', label: 'EMI Calculator' },
  { href: '#why-us', label: 'Why Money Zone?' },
  { href: '#referral', label: 'Refer & Earn' },
  { href: '#payment', label: 'Pay EMI' },
]

export const features = [
  {
    icon: FaBolt,
    title: 'Quick Approval',
    text: 'Get loan approval in as little as 24 hours with our fast processing.',
  },
  {
    icon: FaFileAlt,
    title: 'Minimal Documentation',
    text: 'Simple KYC and income proof. Upload documents online in minutes.',
  },
  {
    icon: FaPercent,
    title: 'Lowest Interest Rates',
    text: 'Compare offers from 15+ banks & NBFCs to get the best rate.',
  },
  {
    icon: FaShieldAlt,
    title: '100% Secure',
    text: 'Your personal and financial data is encrypted and fully protected.',
  },
  {
    icon: FaDoorOpen,
    title: 'Doorstep Service',
    text: 'Our executives visit you for document pickup and verification.',
  },
  {
    icon: FaHeadset,
    title: '24x7 Support',
    text: 'Dedicated relationship managers available on call, email & WhatsApp.',
  },
]

export const stats = [
  { icon: FaUsers, end: 50000, prefix: '', suffix: '+', label: 'Happy Customers' },
  { icon: FaRupeeSign, end: 500, prefix: '₹', suffix: ' Cr+', label: 'Loans Disbursed' },
  { icon: FaBuilding, end: 100, prefix: '', suffix: '+', label: 'Branches & Partners' },
  { icon: FaHandshake, end: 15, prefix: '', suffix: '+', label: 'Banking Partners' },
]

export const awards = [
  { icon: FaTrophy, title: 'Best NBFC Partner 2025', by: 'India Lending Awards' },
  { icon: FaAward, title: 'Excellence in Customer Service', by: 'Finance Excellence Summit' },
  { icon: FaMedal, title: 'Fastest Growing DSA', by: 'Banking Frontiers 2025' },
]

export const partners = [
  { name: 'HDFC Bank', logo: logoHdfc },
  { name: 'ICICI Bank', logo: logoIcici },
  { name: 'Axis Bank', logo: logoAxis },
  { name: 'Kotak Mahindra Bank', logo: logoKotak },
  { name: 'State Bank of India', logo: logoSbi },
  { name: 'Bajaj Finserv', logo: logoBajaj },
]

export const referralSteps = [
  { icon: FaUserFriends, title: 'Refer', text: 'Generate your referral ID and share it with friends & family.' },
  { icon: FaFileSignature, title: 'Friend Applies', text: 'Your friend applies for a loan using your referral ID.' },
  { icon: FaGift, title: 'You Earn', text: 'Earn up to ₹5,000 once the loan is successfully disbursed.' },
]

export const faqs = [
  {
    q: 'Who can apply for a loan through Money Zone?',
    a: 'Any Indian resident aged 21–60 years with a regular income — salaried or self-employed — can apply. Eligibility depends on your income, credit score and the lender’s policy.',
  },
  {
    q: 'What documents are required?',
    a: 'Typically PAN card, Aadhaar card, last 3 months’ salary slips or bank statements, and address proof. Business loans may also need ITR, GST returns and business proof.',
  },
  {
    q: 'How long does loan approval take?',
    a: 'Personal loans can be approved in as little as 24 hours. Home loans, business loans and loans against property usually take 3–7 working days after document verification.',
  },
  {
    q: 'Does Money Zone charge any fees?',
    a: 'Our advisory service is free for customers. You only pay the processing fee charged by the bank or NBFC, which is clearly disclosed before you sign.',
  },
  {
    q: 'Will checking my CIBIL score reduce it?',
    a: 'No. Checking your own score with us is a soft enquiry and has no impact on your CIBIL score.',
  },
  {
    q: 'Can I prepay or foreclose my loan?',
    a: 'Yes. Most lenders allow prepayment after a lock-in period. Floating-rate home loans have no foreclosure charges; other loans may carry a small fee as per the lender’s terms.',
  },
  {
    q: 'How do I track my application?',
    a: 'Click “Track Application” at the top of the page and enter your application ID or registered mobile number to see the latest status.',
  },
]

export const paymentMethods = [
  { icon: FaMoneyCheckAlt, label: 'UPI' },
  { icon: FaUniversity, label: 'Net Banking' },
  { icon: FaCreditCard, label: 'Debit Card' },
  { icon: FaCreditCard, label: 'Credit Card' },
  { icon: SiGooglepay, label: 'Google Pay' },
  { icon: SiPhonepe, label: 'PhonePe' },
  { icon: SiPaytm, label: 'Paytm' },
]
