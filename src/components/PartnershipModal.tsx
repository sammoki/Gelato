import { useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { FLAVOR_CONCEPTS } from '../data/presentationData';

interface PartnershipModalProps {
  open: boolean;
  onClose: () => void;
}

export function PartnershipModal({ open, onClose }: PartnershipModalProps) {
  const [brandName, setBrandName] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactChannel, setContactChannel] = useState('');
  const [selectedFlavors, setSelectedFlavors] = useState<string[]>(['pistachio', 'chocolate']);
  const [volume, setVolume] = useState('500-1500');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const toggleFlavor = (id: string) => {
    setSelectedFlavors((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!brandName.trim() || !contactName.trim() || !contactChannel.trim()) {
      setError('لطفاً نام کافه، نام مسئول و شماره تماس یا ایمیل را وارد کنید.');
      return;
    }
    const isEmail = contactChannel.includes('@');
    const digitsOnly = contactChannel.replace(/\D/g, '');
    if (!isEmail && digitsOnly.length < 8) {
      setError('لطفاً یک شماره تماس معتبر یا نشانی ایمیل وارد نمایید.');
      return;
    }
    setError('');
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#242321]/70 p-4 sm:p-6"
          onClick={resetAndClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="partnership-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-xl rounded-sm border border-[#30251F]/15 bg-[#F3EFE7] p-7 text-[#242321] shadow-2xl sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="بستن پنجره"
              className="absolute left-5 top-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#30251F]/15 text-[#30251F] transition-colors hover:bg-[#E8DFD0]"
            >
              <X className="h-4 w-4" />
            </button>

            {submitted ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-[#30251F]/20 bg-[#E8DFD0] text-[#30251F]">
                  <Check className="h-5 w-5" />
                </div>
                <p className="font-en-sans text-xs tracking-[0.2em] text-[#A99B89]">
                  REQUEST REGISTERED
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-[#30251F]">
                  درخواست جلسه و نمونه اختصاصی ثبت شد
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#242321]/75">
                  مشخصات برند <span className="font-semibold text-[#30251F]">{brandName}</span> برای
                  بررسی هویت بصری و هماهنگی تست طعم‌ها ثبت گردید.
                </p>
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="mt-7 cursor-pointer rounded-sm bg-[#30251F] px-6 py-2.5 text-sm font-medium text-[#F3EFE7] transition-colors hover:bg-[#242321]"
                >
                  بازگشت به ارائه
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <p className="font-en-sans text-[11px] tracking-[0.22em] text-[#A99B89]">
                  PRIVATE LABEL PARTNERSHIP
                </p>
                <h3
                  id="partnership-modal-title"
                  className="mt-1.5 text-2xl font-semibold text-[#30251F]"
                >
                  شروع همکاری اختصاصی
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#242321]/70">
                  برای دریافت کاتالوگ طراحی، مشاوره هویت بسته‌بندی و هماهنگی جلسه تست طعم، اطلاعات کافه خود را ثبت کنید.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="brandName" className="mb-1.5 block text-xs font-medium text-[#30251F]">
                      نام کافه یا برند
                    </label>
                    <input
                      id="brandName"
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="مثال: کافه نوآر"
                      className="w-full rounded-sm border border-[#30251F]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#242321] placeholder:text-[#A99B89] focus:border-[#30251F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contactName" className="mb-1.5 block text-xs font-medium text-[#30251F]">
                      نام و نام خانوادگی
                    </label>
                    <input
                      id="contactName"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="مسئول برند یا خرید"
                      className="w-full rounded-sm border border-[#30251F]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#242321] placeholder:text-[#A99B89] focus:border-[#30251F] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contactChannel" className="mb-1.5 block text-xs font-medium text-[#30251F]">
                      شماره تماس یا ایمیل
                    </label>
                    <input
                      id="contactChannel"
                      type="text"
                      dir="ltr"
                      value={contactChannel}
                      onChange={(e) => setContactChannel(e.target.value)}
                      placeholder="0912... / name@cafe.com"
                      className="w-full rounded-sm border border-[#30251F]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-left text-sm text-[#242321] placeholder:text-[#A99B89] focus:border-[#30251F] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="volume" className="mb-1.5 block text-xs font-medium text-[#30251F]">
                      برآورد تیراژ ماهانه (ظرف ۱۰۰ گرمی)
                    </label>
                    <select
                      id="volume"
                      value={volume}
                      onChange={(e) => setVolume(e.target.value)}
                      className="w-full rounded-sm border border-[#30251F]/20 bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#242321] focus:border-[#30251F] focus:outline-none"
                    >
                      <option value="500-1500">۵۰۰ تا ۱,۵۰۰ عدد در ماه</option>
                      <option value="1500-4000">۱,۵۰۰ تا ۴,۰۰۰ عدد در ماه</option>
                      <option value="4000+">بیش از ۴,۰۰۰ عدد (زنجیره‌ای)</option>
                    </select>
                  </div>
                </div>

                <div className="mt-5">
                  <span className="mb-2 block text-xs font-medium text-[#30251F]">
                    طعم‌های مورد علاقه برای جلسه تست
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {FLAVOR_CONCEPTS.map((flavor) => {
                      const active = selectedFlavors.includes(flavor.id);
                      return (
                        <button
                          key={flavor.id}
                          type="button"
                          onClick={() => toggleFlavor(flavor.id)}
                          className={`cursor-pointer rounded-sm border px-3 py-1.5 text-xs transition-colors ${
                            active
                              ? 'border-[#30251F] bg-[#30251F] text-[#F3EFE7]'
                              : 'border-[#30251F]/20 bg-[#FAF7F2] text-[#242321] hover:border-[#30251F]/50'
                          }`}
                        >
                          {flavor.faName}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <p className="mt-4 text-xs font-medium text-[#8B2E24]" role="alert">
                    {error}
                  </p>
                )}

                <div className="mt-7 flex items-center justify-between border-t border-[#30251F]/12 pt-5">
                  <span className="text-xs text-[#242321]/60">
                    پاسخگویی در کمتر از ۲۴ ساعت کاری
                  </span>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-sm bg-[#30251F] px-6 py-2.5 text-sm font-medium text-[#F3EFE7] transition-colors hover:bg-[#242321]"
                  >
                    ارسال درخواست همکاری
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
