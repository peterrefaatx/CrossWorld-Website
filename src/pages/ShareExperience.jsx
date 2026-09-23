import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Star, CheckCircle, ArrowLeft, ArrowRight, Home } from 'lucide-react';
import SEO from '../components/SEO';

export default function ShareExperience() {
  const { t, i18n } = useTranslation();
  const { lang } = useParams();
  const currentLang = lang || i18n.language || 'ar';
  const isRTL = currentLang === 'ar';

  const [formData, setFormData] = useState({
    name: '',
    country: '',
    role: '',
    text: '',
    rating: 5
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError(t('shareExperience.errors.fileSize'));
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setError(t('shareExperience.errors.fileType'));
      return;
    }

    setPhotoFile(file);
    
    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result);
    };
    reader.readAsDataURL(file);
    setError('');
  };

  const handleRatingClick = (rating) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!photoFile) {
      setError(t('shareExperience.errors.photoRequired'));
      return;
    }

    if (!formData.name.trim()) {
      setError(t('shareExperience.errors.nameRequired'));
      return;
    }

    if (!formData.country.trim()) {
      setError(t('shareExperience.errors.countryRequired'));
      return;
    }

    if (formData.text.trim().length < 50) {
      setError(t('shareExperience.errors.textTooShort'));
      return;
    }

    if (formData.text.trim().length > 500) {
      setError(t('shareExperience.errors.textTooLong'));
      return;
    }

    setLoading(true);

    try {
      const apiBaseUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name.trim());
      formDataToSend.append('country', formData.country.trim());
      formDataToSend.append('role', formData.role.trim());
      formDataToSend.append('text', formData.text.trim());
      formDataToSend.append('rating', formData.rating);
      formDataToSend.append('photo', photoFile);

      const response = await fetch(`${apiBaseUrl}/v1/testimonials/public`, {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit testimonial');
      }

      setSuccess(true);
      
      // Reset form
      setFormData({
        name: '',
        country: '',
        role: '',
        text: '',
        rating: 5
      });
      setPhotoFile(null);
      setPhotoPreview(null);

    } catch (err) {
      setError(err.message || t('shareExperience.errors.submitFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleShareAnother = () => {
    setSuccess(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const characterCount = formData.text.length;
  const isTextValid = characterCount >= 50 && characterCount <= 500;

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className={`bg-[#F8FAFB] min-h-screen text-[#032C48] ${isRTL ? 'font-baloo' : 'font-roboto'}`}>
      <SEO titleKey="seo.shareExperience.title" descriptionKey="seo.shareExperience.description" />
      
      {/* Main Content */}
      <section className="pt-36 pb-24">
        <div className="max-w-2xl mx-auto px-6 lg:px-12">


          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-8 text-center"
          >
            <h1 className={`${isRTL ? 'font-cairo' : 'font-heading'} text-4xl font-black text-[#032C48] mb-3 tracking-tight`}>
              {t('shareExperience.title')}
            </h1>
            <p className="text-lg text-[#032C48]/70 leading-relaxed max-w-xl mx-auto">
              {t('shareExperience.description')}
            </p>
          </motion.div>

          <AnimatePresence mode="wait">
            {success ? (
              // Success Screen
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
                className="bg-white p-12 rounded-[7px] shadow-sm border border-[#032C48]/5 text-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <CheckCircle className="w-12 h-12 text-green-500" />
                </motion.div>

                <h2 className={`${isRTL ? 'font-cairo' : 'font-heading'} text-3xl font-bold text-[#032C48] mb-4`}>
                  {t('shareExperience.success.title')}
                </h2>
                <p className="text-[#032C48]/70 text-lg mb-8">
                  {t('shareExperience.success.message')}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button
                    onClick={handleShareAnother}
                    className="px-6 py-3 bg-[#032C48] text-white font-semibold rounded-[7px] hover:bg-[#032C48]/90 transition-colors"
                  >
                    {t('shareExperience.success.shareAnother')}
                  </button>
                  <Link
                    to={`/${currentLang}`}
                    className="px-6 py-3 bg-white border border-[#032C48]/20 text-[#032C48] font-semibold rounded-[7px] hover:bg-[#F8FAFB] transition-colors inline-flex items-center justify-center gap-2"
                  >
                    {t('shareExperience.success.backHome')}
                    {isRTL ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
                  </Link>
                </div>
              </motion.div>
            ) : (
              // Form
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleSubmit}
                className="contact-form-light bg-white p-8 md:p-10 rounded-[7px] shadow-sm border border-[#032C48]/5 space-y-6"
              >
                {/* Photo Upload */}
                <div>
                  <label className="block text-sm font-semibold text-[#032C48] mb-3">
                    {t('shareExperience.form.photo')} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <div className={`w-32 h-32 rounded-full overflow-hidden border-[3px] ${photoPreview ? 'border-[#032C48]' : 'border-[#032C48]/10'} transition-colors`}>
                        {photoPreview ? (
                          <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-[#F8FAFB] flex items-center justify-center">
                            <Upload className="w-8 h-8 text-[#032C48]/40" />
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <label className="cursor-pointer px-6 py-2.5 bg-white text-[#032C48] font-semibold rounded-[7px] hover:bg-[#F8FAFB] transition-colors border border-[#032C48]/20 shadow-sm">
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                      {t('shareExperience.form.choosePhoto')}
                    </label>
                    <p className="text-xs text-[#032C48]/50 text-center font-medium">
                      {t('shareExperience.form.photoHint')}
                    </p>
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-sm font-semibold text-[#032C48] mb-2">
                    {t('shareExperience.form.name')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder={t('shareExperience.form.namePlaceholder')}
                    className="w-full px-4 py-3 bg-white border border-[#032C48]/10 rounded-[7px] focus:border-[#032C48]/30 focus:ring-2 focus:ring-[#032C48]/10 transition-all outline-none text-[#032C48] placeholder:text-[#032C48]/40"
                    required
                  />
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-semibold text-[#032C48] mb-2">
                    {t('shareExperience.form.country')} <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="country"
                    value={formData.country}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder={t('shareExperience.form.countryPlaceholder')}
                    className="w-full px-4 py-3 bg-white border border-[#032C48]/10 rounded-[7px] focus:border-[#032C48]/30 focus:ring-2 focus:ring-[#032C48]/10 transition-all outline-none text-[#032C48] placeholder:text-[#032C48]/40"
                    required
                  />
                </div>

                {/* Role (Optional) */}
                <div>
                  <label className="block text-sm font-semibold text-[#032C48] mb-2">
                    {t('shareExperience.form.role')} <span className="text-xs text-[#032C48]/50 font-normal">({t('shareExperience.form.optional')})</span>
                  </label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    maxLength={50}
                    placeholder={t('shareExperience.form.rolePlaceholder')}
                    className="w-full px-4 py-3 bg-white border border-[#032C48]/10 rounded-[7px] focus:border-[#032C48]/30 focus:ring-2 focus:ring-[#032C48]/10 transition-all outline-none text-[#032C48] placeholder:text-[#032C48]/40"
                  />
                </div>

                {/* Rating */}
                <div>
                  <label className="block text-sm font-semibold text-[#032C48] mb-3">
                    {t('shareExperience.form.rating')} <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2" dir="ltr">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => handleRatingClick(star)}
                        className="transition-transform hover:scale-110"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= formData.rating
                              ? 'fill-[#F5A623] text-[#F5A623]'
                              : 'text-[#032C48]/10 fill-[#032C48]/5'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience Text */}
                <div>
                  <label className="block text-sm font-semibold text-[#032C48] mb-2">
                    {t('shareExperience.form.experience')} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="text"
                    value={formData.text}
                    onChange={handleInputChange}
                    maxLength={500}
                    rows={6}
                    placeholder={t('shareExperience.form.experiencePlaceholder')}
                    className="w-full px-4 py-3 bg-white border border-[#032C48]/10 rounded-[7px] focus:border-[#032C48]/30 focus:ring-2 focus:ring-[#032C48]/10 transition-all outline-none resize-none text-[#032C48] placeholder:text-[#032C48]/40"
                    required
                  />
                  <div className={`text-xs mt-2 font-medium ${isTextValid ? 'text-green-600' : characterCount > 500 ? 'text-red-500' : 'text-[#032C48]/50'}`}>
                    {characterCount}/500 {t('shareExperience.form.characters')}
                    {characterCount < 50 && ` (${t('shareExperience.form.minimum')} 50)`}
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 border border-red-100 rounded-[7px] text-red-600 text-sm font-medium"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading || !isTextValid}
                  className="w-full py-4 bg-[#032C48] text-white font-bold rounded-[7px] hover:bg-[#032C48]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 shadow-sm"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {t('shareExperience.form.submitting')}
                    </>
                  ) : (
                    <>
                      {t('shareExperience.form.submit')}
                      {isRTL ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                    </>
                  )}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
