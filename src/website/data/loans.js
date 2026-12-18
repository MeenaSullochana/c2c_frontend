import { FaUserTie, FaBriefcase, FaCreditCard, FaHome, FaCoins, FaBuilding } from 'react-icons/fa'
import personalLoanImg from '../assets/images/loans/personal-loan.jpg'
import businessLoanImg from '../assets/images/loans/business-loan.jpg'
import creditCardImg from '../assets/images/loans/credit-card.jpg'
import homeLoanImg from '../assets/images/loans/home-loan.jpg'
import goldLoanImg from '../assets/images/loans/gold-loan.jpg'
import lapImg from '../assets/images/loans/loan-against-property.jpg'

export const loans = [
  {
    id: 'pl',
    code: 'PL',
    name: 'Personal Loan',
    icon: FaUserTie,
    image: personalLoanImg,
    short: 'Instant personal loan up to ₹25 Lakh',
    description:
      'Meet your wedding, travel, medical or personal expenses with a quick, collateral-free personal loan.',
    features: [
      { label: 'Interest', value: 'From 10.49% p.a.' },
      { label: 'Amount', value: 'Up to ₹25 Lakh' },
      { label: 'Tenure', value: '12 - 60 months' },
    ],
    benefits: [
      'Approval within 24 hours',
      'No collateral or guarantor',
      'Minimal paperwork, 100% digital',
      'Flexible repayment options',
    ],
    eligibility: ['Salaried, age 21 - 60 years', 'Min. monthly income ₹20,000', 'CIBIL score 700+'],
    documents: ['PAN & Aadhaar card', 'Last 3 months salary slips', '6 months bank statement'],
  },
  {
    id: 'bl',
    code: 'BL',
    name: 'Business Loan',
    icon: FaBriefcase,
    image: businessLoanImg,
    short: 'Grow your business with loans up to ₹50 Lakh',
    description:
      'Expand operations, buy inventory or manage working capital with collateral-free business funding.',
    features: [
      { label: 'Interest', value: 'From 14% p.a.' },
      { label: 'Amount', value: 'Up to ₹50 Lakh' },
      { label: 'Tenure', value: '12 - 48 months' },
    ],
    benefits: [
      'Collateral-free funding',
      'For MSMEs, traders & professionals',
      'Quick disbursal in 72 hours',
      'Part-prepayment facility',
    ],
    eligibility: ['Business vintage 2+ years', 'Annual turnover ₹20 Lakh+', 'Age 24 - 65 years'],
    documents: ['PAN, Aadhaar & GST certificate', 'Last 2 years ITR', '12 months bank statement'],
  },
  {
    id: 'cc',
    code: 'CC',
    name: 'Credit Card',
    icon: FaCreditCard,
    image: creditCardImg,
    short: 'Lifetime free cards with exciting rewards',
    description:
      'Choose from top bank credit cards with lifetime-free options, cashback, lounge access and rewards.',
    features: [
      { label: 'Annual Fee', value: 'Lifetime Free' },
      { label: 'Cashback', value: 'Up to 5%' },
      { label: 'Approval', value: 'Instant' },
    ],
    benefits: [
      'Compare cards from 15+ banks',
      'Airport lounge access',
      'Fuel surcharge waiver',
      'Reward points on every spend',
    ],
    eligibility: ['Age 21 - 60 years', 'Salaried or self-employed', 'CIBIL score 720+'],
    documents: ['PAN & Aadhaar card', 'Latest salary slip or ITR', 'Address proof'],
  },
  {
    id: 'hl',
    code: 'HL',
    name: 'Home Loan',
    icon: FaHome,
    image: homeLoanImg,
    short: 'Low interest home loans starting 8.35% p.a.',
    description:
      'Buy, build or renovate your dream home with attractive interest rates and long repayment tenure.',
    features: [
      { label: 'Interest', value: 'From 8.35% p.a.' },
      { label: 'Amount', value: 'Up to ₹5 Crore' },
      { label: 'Tenure', value: 'Up to 30 years' },
    ],
    benefits: [
      'Balance transfer with top-up',
      'Tax benefits under 80C & 24(b)',
      'Doorstep document pickup',
      'Zero prepayment charges*',
    ],
    eligibility: ['Salaried or self-employed', 'Age 21 - 65 years', 'Stable income for 2+ years'],
    documents: ['KYC & income proof', 'Property documents', '6 months bank statement'],
  },
  {
    id: 'gl',
    code: 'GL',
    name: 'Gold Loan',
    icon: FaCoins,
    image: goldLoanImg,
    short: 'Instant cash against your gold',
    description:
      'Get instant funds against your gold jewellery with the highest per-gram value and complete safety.',
    features: [
      { label: 'Interest', value: 'From 9% p.a.' },
      { label: 'Amount', value: 'Up to ₹1 Crore' },
      { label: 'Tenure', value: '3 - 36 months' },
    ],
    benefits: [
      'Disbursal in 30 minutes',
      'Gold stored in insured vaults',
      'No income proof required',
      'Pay interest only option',
    ],
    eligibility: ['Age 18 years and above', 'Gold of 18 - 22 carat purity', 'No CIBIL check required'],
    documents: ['PAN card', 'Aadhaar card', 'Passport size photo'],
  },
  {
    id: 'lap',
    code: 'LAP',
    name: 'Loan Against Property',
    icon: FaBuilding,
    image: lapImg,
    short: 'Unlock the value of your property',
    description:
      'Get high-value funding against your residential or commercial property for business or personal needs.',
    features: [
      { label: 'Interest', value: 'From 9.25% p.a.' },
      { label: 'Amount', value: 'Up to ₹10 Crore' },
      { label: 'Tenure', value: 'Up to 15 years' },
    ],
    benefits: [
      'Residential & commercial property',
      'Up to 70% of property value',
      'Lower EMIs with long tenure',
      'Balance transfer with top-up',
    ],
    eligibility: ['Salaried or self-employed', 'Age 25 - 70 years', 'Clear property title'],
    documents: ['KYC & income proof', 'Property title documents', '12 months bank statement'],
  },
]
