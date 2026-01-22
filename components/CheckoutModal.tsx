'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, User, Mail, Phone, CreditCard, Calendar, Lock, Clock } from 'lucide-react'
import NeonButton from '@/components/ui/NeonButton'
import { Typography } from '@/components/ui/Typography'
import { toast } from 'sonner'

interface CheckoutModalProps {
  isOpen: boolean
  onClose: () => void
  party: {
    id: string
    name: string
    venue: string
    date: string
  }
  ticket: {
    id: string
    type: string
    price: number
  }
}

export default function CheckoutModal({ isOpen, onClose, party, ticket }: CheckoutModalProps) {
  const [step, setStep] = useState(1)
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes in seconds
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
    zip: '',
  })
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          toast.error('Time expired - ticket released')
          onClose()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isOpen, onClose])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = (matches && matches[0]) || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const formatExpiry = (value: string) => {
    const v = value.replace(/\D/g, '')
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4)
    }
    return v
  }

  const handleInputChange = (field: string, value: string) => {
    if (field === 'cardNumber') {
      value = formatCardNumber(value)
    } else if (field === 'expiry') {
      value = formatExpiry(value)
    } else if (field === 'phone') {
      value = value.replace(/\D/g, '').substring(0, 10)
    } else if (field === 'cvv') {
      value = value.replace(/\D/g, '').substring(0, 3)
    } else if (field === 'zip') {
      value = value.replace(/\D/g, '').substring(0, 5)
    }

    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const isStep1Valid = formData.name && formData.email && formData.phone.length === 10
  const isStep2Valid =
    formData.cardNumber.replace(/\s/g, '').length === 16 &&
    formData.expiry.length === 5 &&
    formData.cvv.length === 3 &&
    formData.zip.length === 5

  const handleContinue = () => {
    if (step === 1 && isStep1Valid) {
      setStep(2)
    }
  }

  const handleBack = () => {
    if (step === 2) {
      setStep(1)
    }
  }

  const handlePurchase = async () => {
    if (!isStep2Valid) {
      toast.error('Please complete all payment fields')
      return
    }

    setProcessing(true)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        toast.error('Please log in to purchase')
        return
      }

      // Create reservation first
      const reserveResponse = await fetch('/api/tickets/reserve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ticket_type_id: ticket.id,
          party_id: party.id,
        }),
      })

      if (!reserveResponse.ok) {
        throw new Error('Failed to reserve ticket')
      }

      const reservation = await reserveResponse.json()

      // Process payment
      const purchaseResponse = await fetch('/api/tickets/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reservation_id: reservation.id,
          buyer_info: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
          },
          payment_info: {
            card_number: formData.cardNumber.replace(/\s/g, ''),
            expiry: formData.expiry,
            cvv: formData.cvv,
            zip: formData.zip,
          },
        }),
      })

      if (!purchaseResponse.ok) {
        throw new Error('Payment failed')
      }

      toast.success('Ticket purchased! Check your wallet')
      onClose()
      // Navigate to wallet
      window.location.href = '/tickets'
    } catch (error: any) {
      toast.error(error.message || 'Purchase failed')
    } finally {
      setProcessing(false)
    }
  }

  const deadlineTime = new Date(Date.now() + timeLeft * 1000).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 max-h-[90vh] bg-amp-black rounded-t-[24px] border-t border-amp-border z-50 max-w-[430px] mx-auto overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="sticky top-0 bg-amp-black border-b border-amp-border p-6 flex items-center justify-between z-10">
              <Typography variant="h2" className="text-[28px]">
                {step === 1 ? 'Your Information' : 'Payment'}
              </Typography>
              <button onClick={onClose} className="p-2 hover:bg-amp-card rounded-lg">
                <X size={24} className="text-amp-text-primary" />
              </button>
            </div>

            {/* 5-Minute Timer */}
            <div className="mx-6 mt-4 mb-4 p-3 rounded-amp-button bg-gradient-card border border-[rgba(123,43,255,0.3)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-amp-pink" />
                <div>
                  <Typography variant="label" className="text-[11px]">
                    Ticket Reserved
                  </Typography>
                  <Typography
                    variant="price"
                    className={`text-[20px] ${timeLeft < 60 ? 'text-amp-pink' : 'text-amp-purple'}`}
                    style={{
                      textShadow:
                        timeLeft < 60
                          ? '0 0 20px rgba(255, 46, 209, 0.5)'
                          : '0 0 20px rgba(123, 43, 255, 0.5)',
                    }}
                  >
                    {formatTime(timeLeft)}
                  </Typography>
                </div>
              </div>
              <div className="text-right">
                <Typography variant="label" className="text-[11px]">
                  Complete by
                </Typography>
                <Typography variant="price" className="text-[14px] text-amp-text-primary">
                  {deadlineTime}
                </Typography>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-6 pb-6">
              {/* Ticket Summary */}
              <div className="amp-card p-4 mb-6">
                <Typography variant="h3" className="text-[20px] mb-2">
                  {party.name}
                </Typography>
                <Typography variant="body" className="text-amp-text-tertiary text-[14px] mb-1">
                  {ticket.type}
                </Typography>
                <Typography variant="label" className="text-[12px] mb-4">
                  {party.date} · {party.venue}
                </Typography>
                <div className="text-right">
                  <Typography
                    variant="price"
                    className="text-[32px] text-amp-pink neon-glow-pink"
                  >
                    ${ticket.price}
                  </Typography>
                </div>
              </div>

              {/* Step Indicator */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex-1 h-1 rounded-full bg-amp-border overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      step >= 1 ? 'bg-gradient-primary' : 'bg-amp-border'
                    }`}
                    style={{ width: step >= 2 ? '100%' : step === 1 ? '50%' : '0%' }}
                  />
                </div>
                <div className="flex-1 h-1 rounded-full bg-amp-border overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      step >= 2 ? 'bg-gradient-primary' : 'bg-amp-border'
                    }`}
                    style={{ width: step >= 2 ? '100%' : '0%' }}
                  />
                </div>
              </div>

              {/* Step 1: User Information */}
              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block mb-2 font-poppins font-semibold text-[14px]">
                      Full Name *
                    </label>
                    <div className="relative">
                      <User
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-amp-text-label"
                      />
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="w-full h-12 pl-12 pr-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 font-poppins font-semibold text-[14px]">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-amp-text-label"
                      />
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full h-12 pl-12 pr-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none"
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 font-poppins font-semibold text-[14px]">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <Phone
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-amp-text-label"
                      />
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="w-full h-12 pl-12 pr-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-urbanist text-[16px] focus:border-amp-purple focus:outline-none"
                        placeholder="(555) 123-4567"
                        maxLength={14}
                      />
                    </div>
                    <Typography variant="label" className="text-[11px] mt-1.5">
                      We&apos;ll send your ticket and updates via SMS
                    </Typography>
                  </div>

                  <NeonButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={handleContinue}
                    disabled={!isStep1Valid}
                    className="mt-6"
                  >
                    Continue to Payment
                  </NeonButton>
                </div>
              )}

              {/* Step 2: Payment Information */}
              {step === 2 && (
                <div className="space-y-4">
                  <button
                    onClick={handleBack}
                    className="text-amp-purple font-urbanist text-[14px] hover:text-amp-pink mb-4"
                  >
                    ← Back to Information
                  </button>

                  <div>
                    <label className="block mb-2 font-poppins font-semibold text-[14px]">
                      Card Number *
                    </label>
                    <div className="relative">
                      <CreditCard
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-amp-text-label"
                      />
                      <input
                        type="text"
                        value={formData.cardNumber}
                        onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                        className="w-full h-12 pl-12 pr-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-orbitron font-semibold text-[16px] focus:border-amp-purple focus:outline-none"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block mb-2 font-poppins font-semibold text-[14px]">
                        Expiry Date *
                      </label>
                      <div className="relative">
                        <Calendar
                          size={20}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-amp-text-label"
                        />
                        <input
                          type="text"
                          value={formData.expiry}
                          onChange={(e) => handleInputChange('expiry', e.target.value)}
                          className="w-full h-12 pl-12 pr-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-orbitron font-semibold text-[16px] focus:border-amp-purple focus:outline-none"
                          placeholder="MM/YY"
                          maxLength={5}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block mb-2 font-poppins font-semibold text-[14px]">
                        CVV *
                      </label>
                      <div className="relative">
                        <Lock
                          size={20}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-amp-text-label"
                        />
                        <input
                          type="password"
                          value={formData.cvv}
                          onChange={(e) => handleInputChange('cvv', e.target.value)}
                          className="w-full h-12 pl-12 pr-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-orbitron font-semibold text-[16px] focus:border-amp-purple focus:outline-none"
                          placeholder="123"
                          maxLength={3}
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block mb-2 font-poppins font-semibold text-[14px]">
                      Billing ZIP Code *
                    </label>
                    <input
                      type="text"
                      value={formData.zip}
                      onChange={(e) => handleInputChange('zip', e.target.value)}
                      className="w-full h-12 px-4 rounded-amp-input bg-amp-card border border-amp-border text-amp-text-primary font-orbitron font-semibold text-[16px] focus:border-amp-purple focus:outline-none"
                      placeholder="12345"
                      maxLength={5}
                    />
                  </div>

                  {/* Security Badge */}
                  <div className="amp-card p-4 border border-[rgba(123,43,255,0.3)] bg-[rgba(123,43,255,0.1)]">
                    <div className="flex items-center gap-2 mb-2">
                      <Lock size={16} className="text-amp-purple" />
                      <Typography variant="body" className="text-amp-purple font-poppins font-semibold text-[14px]">
                        Secure Payment
                      </Typography>
                    </div>
                    <Typography variant="label" className="text-[11px]">
                      Your payment information is encrypted and secure
                    </Typography>
                  </div>

                  <NeonButton
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={handlePurchase}
                    disabled={!isStep2Valid || processing}
                    className="mt-6"
                  >
                    {processing ? 'Processing...' : `Pay $${ticket.price}`}
                  </NeonButton>

                  <Typography variant="label" className="text-center text-[11px] mt-4">
                    By completing this purchase, you agree to our terms and conditions
                  </Typography>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}






