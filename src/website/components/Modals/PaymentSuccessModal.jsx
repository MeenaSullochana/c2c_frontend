import { FaCheckCircle } from 'react-icons/fa'
import Modal from '../Modal/Modal'
import { formatINR } from '../../utils/validation'
import './Modals.css'

export default function PaymentSuccessModal({ payment, onClose }) {
  return (
    <Modal open onClose={onClose} title="Payment Request Initiated" icon={FaCheckCircle} size="sm">
      <div className="payment-success">
        <span className="payment-success__icon">
          <FaCheckCircle />
        </span>
        <p>
          Your payment request of <strong>{formatINR(payment.amount)}</strong> has been initiated successfully.
        </p>
        <dl className="payment-success__details">
          <div>
            <dt>Reference No.</dt>
            <dd>{payment.reference}</dd>
          </div>
          <div>
            <dt>Loan Account</dt>
            <dd>{payment.account}</dd>
          </div>
          <div>
            <dt>Mobile</dt>
            <dd>{payment.mobile}</dd>
          </div>
        </dl>
        <p className="secure-note">A payment link has been sent to your registered mobile number (demo).</p>
        <button className="btn btn--red btn--block" onClick={onClose}>
          Done
        </button>
      </div>
    </Modal>
  )
}
