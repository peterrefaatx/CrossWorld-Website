import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import SEO from "@/components/SEO";

import { Calendar, ArrowRight } from "lucide-react";

import { motion } from "framer-motion";

import staticArticles from "@/data/articles";
import { articles as apiArticles } from "@/api/apiClient";



export default function Article() {

  const { id, lang } = useParams();

  const currentLang = lang || 'ar';

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        setLoading(true);
        // Try fetching from the database API
        const data = await apiArticles.getById(id);
        setArticle(data);
      } catch (err) {
        console.warn("Failed to load article from API, checking static data:", err);
        // Fallback to static articles data
        const found = staticArticles.find(a => a.id === parseInt(id));
        setArticle(found || null);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);



  // Function to convert URLs in text to clickable links

  const renderContentWithLinks = (text) => {

    const urlRegex = /(https?:\/\/[^\s]+)/g;

    const parts = text.split(urlRegex);

    

    return parts.map((part, index) => {

      if (part.match(urlRegex)) {

        return (

          <a

            key={index}

            href={part}

            target="_blank"

            rel="noopener noreferrer"

            className="text-accent hover:text-accent/80 underline font-semibold break-all"

          >

            {part}

          </a>

        );

      }

      return <span key={index}>{part}</span>;

    });

  };



  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-accent/20 border-t-accent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!article) {

    return (

      <div className="min-h-screen flex items-center justify-center" dir="rtl">

        <div className="text-center">

          <h1 className="text-2xl font-bold text-gray-800 mb-4">المقال غير موجود</h1>

          <Link to={`/${currentLang}`} className="text-accent hover:underline">العودة للرئيسية</Link>

        </div>

      </div>

    );

  }



  return (

    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-secondary/30 to-background">
      <SEO 
        fallbackTitle={article ? `${article.title}` : 'CrossWorld'} 
        fallbackDesc={article ? article.content.substring(0, 155).trim() + "..." : "خدمات الهجرة والإقامة في إسبانيا"} 
      />

      {/* Header */}

      <div className="bg-gradient-to-b from-secondary/50 to-transparent pt-32 pb-12">

        <div className="w-full max-w-full sm:max-w-[90%] mx-auto px-4 sm:px-6 lg:px-12">

          <Link to={`/${currentLang}`} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition mb-8">

            <ArrowRight className="w-4 h-4" />

            العودة للرئيسية

          </Link>



          <motion.div

            initial={{ opacity: 0, y: 20 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.5 }}

          >

            <div className="flex items-center gap-3 mb-6">

              <span className="bg-accent text-white text-xs font-bold uppercase px-4 py-2 rounded-full">

                أخبار

              </span>

              <span className="flex items-center gap-2 text-sm text-muted-foreground">

                <Calendar className="w-4 h-4" />

                {new Date(article.created_at).toLocaleDateString('ar', {

                  year: 'numeric',

                  month: 'long',

                  day: 'numeric'

                })}

              </span>

            </div>



            <h1 className="font-heading text-2xl sm:text-4xl lg:text-6xl font-bold text-white leading-snug sm:leading-relaxed">

              {article.title}

            </h1>

          </motion.div>

        </div>

      </div>



      {/* Featured Image */}

      {article.image && (

        <div className="w-full max-w-full sm:max-w-[90%] mx-auto px-0 sm:px-6 lg:px-12 mb-10 sm:mb-16">

          <motion.div

            initial={{ opacity: 0, scale: 0.98 }}

            animate={{ opacity: 1, scale: 1 }}

            transition={{ duration: 0.5, delay: 0.2 }}

            className="aspect-video rounded-none sm:rounded-3xl overflow-hidden shadow-2xl border-b sm:border border-border"

          >

            <img

              src={article.image}

              alt={article.title}

              className="w-full h-full object-cover"

            />

          </motion.div>

        </div>

      )}



      {/* Content */}

      <div className="w-full max-w-full sm:max-w-[90%] mx-auto px-0 sm:px-6 lg:px-12 pb-20">

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 lg:gap-12">

          {/* Main Content */}

          <motion.article

            initial={{ opacity: 0, y: 15 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.5, delay: 0.3 }}

          >

            <div className="bg-card rounded-none sm:rounded-3xl shadow-sm border-y sm:border border-border p-5 sm:p-8 lg:p-12">

              <div className="prose prose-lg max-w-none">

                <div className="text-base lg:text-lg text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">

                  {renderContentWithLinks(article.content)}

                </div>

              </div>

              

              {/* Step by Step Section */}

              {article.steps && article.steps.length > 0 && (

                <div className="mt-12 pt-12 border-t border-border space-y-8" dir="rtl">

                  <h2 className="font-heading text-xl lg:text-2xl font-bold text-white mb-6 border-b-2 border-accent pb-3">

                    دليل الخطوات المصور للحصول على الرقم:

                  </h2>

                  <div className="space-y-8">

                    {article.steps.map((s, index) => (

                      <div key={index} className="bg-background/40 rounded-2xl border border-border/50 p-6 space-y-4">

                        <div className="flex items-center gap-3">

                          <span className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm">

                            {s.step}

                          </span>

                          <h3 className="font-heading text-base lg:text-lg font-bold text-white">

                            {s.title}

                          </h3>

                        </div>

                        <p className="text-sm text-muted-foreground leading-relaxed">

                          {s.description}

                        </p>

                        {s.image && (

                          <div className="rounded-xl overflow-hidden border border-border/50 shadow-md max-w-2xl mx-auto bg-slate-900/50 p-2">

                            <img

                              src={s.image}

                              alt={s.title}

                              className="w-full h-auto object-contain max-h-[500px]"

                              loading="lazy"

                            />

                          </div>

                        )}

                      </div>

                    ))}

                  </div>

                </div>

              )}

            </div>

          </motion.article>



          {/* Sidebar */}

          <motion.aside

            initial={{ opacity: 0, x: -20 }}

            animate={{ opacity: 1, x: 0 }}

            transition={{ duration: 0.5, delay: 0.4 }}

            className="space-y-5 lg:sticky lg:top-24 self-start hidden lg:block"

          >

            {/* CTA Card - احجز استشارتك */}

            <div className="glass-card rounded-3xl p-8 shadow-2xl relative overflow-hidden border border-accent/20">

              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 rounded-full blur-2xl flex-shrink-0 pointer-events-none" />

              <h3 className="font-heading text-base font-bold text-white mb-3 pb-3 border-b border-white/10">احجز استشارتك</h3>

              <p className="text-sm text-white/60 leading-relaxed mb-5">فريقنا جاهز لمراجعة ملفك وتحديد فرص نجاحك مجاناً.</p>

              <Link to={`/${currentLang}/contact`} className="block w-full text-center py-3 bg-accent text-white text-sm font-semibold rounded-xl hover:bg-accent/90 transition mb-2">

                استشارة مجانية ←

              </Link>

              <a href="https://wa.me/34624783598" target="_blank" rel="noopener noreferrer" className="block w-full text-center py-3 bg-white/10 border border-white/20 text-white text-sm font-semibold rounded-xl hover:bg-white/15 transition">

                واتساب مباشر

              </a>

            </div>



            {/* Contact Card - تواصل معنا */}

            <div className="glass-card rounded-2xl p-6 border border-white/10">

              <h3 className="font-heading text-sm font-bold text-white mb-4 pb-3 border-b-2 border-accent">تواصل معنا</h3>

              <div className="space-y-3">

                <div>

                  <div className="text-[9px] font-bold uppercase text-accent mb-1">Whatsapp</div>

                  <div className="text-xs font-semibold text-white text-right" dir="ltr">+34 624 78 35 98</div>

                </div>

                <div>

                  <div className="text-[9px] font-bold uppercase text-accent mb-1">Email</div>

                  <div className="text-[11px] font-semibold text-white text-right break-all" dir="ltr">info@crossworldspain.com</div>

                </div>

              </div>

            </div>

          </motion.aside>

        </div>



        {/* Back to home */}

        <div className="mt-16 text-center">

          <Link

            to={`/${currentLang}`}

            className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-white font-bold rounded-full hover:bg-accent/90 transition-all shadow-lg hover:shadow-xl"

          >

            <ArrowRight className="w-5 h-5" />

            العودة للرئيسية

          </Link>

        </div>

      </div>

    </div>

  );

}



















