import * as React from "react";
import { Star } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from 'react-i18next';

const TrustSignals = ({
  users = [
    { id: 1, image: "https://i.pravatar.cc/150?img=1" },
    { id: 2, image: "https://i.pravatar.cc/150?img=5" },
    { id: 3, image: "https://i.pravatar.cc/150?img=3" },
    { id: 4, image: "https://i.pravatar.cc/150?img=9" },
    { id: 5, image: "https://i.pravatar.cc/150?img=7" },
  ],
  rating = 5,
  totalUsers = "50+",
  maxVisible = 5,
  size = 48,
  overlap = 14,
}) => {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  
  const visibleAvatars = users.slice(0, maxVisible);

  // Ultra-fast animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const avatarVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0.8,
      x: -10
    },
    visible: (i) => ({
      opacity: 1,
      scale: 1,
      x: 0,
      transition: {
        delay: i * 0.05,
        duration: 0.3,
        type: "spring",
        stiffness: 300,
        damping: 25
      }
    })
  };

  const starVariants = {
    hidden: { 
      opacity: 0, 
      scale: 0
    },
    visible: (i) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: 0.4 + i * 0.05,
        duration: 0.2,
        type: "spring",
        stiffness: 400
      }
    })
  };

  const textVariants = {
    hidden: { opacity: 0, x: 15 },
    visible: {
      opacity: 1,
      x: 0,
      transition: {
        delay: 0.6,
        duration: 0.3
      }
    }
  };

  return (
    <motion.div 
      className="flex items-center gap-4 flex-wrap justify-center" 
      dir={isRTL ? "rtl" : "ltr"}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Avatars Section */}
      <motion.div 
        className={`flex items-center gap-3 ${isRTL ? 'border-l pl-4' : 'border-r pr-4'} border-gray-300 dark:border-white/20`}
        variants={containerVariants}
      >
        <div className={`flex ${isRTL ? '-space-x-reverse' : ''} -space-x-3`} style={{ direction: isRTL ? "rtl" : "ltr" }}>
          {/* Animated total users badge */}
          <motion.div
            className="flex items-center justify-center bg-gradient-to-br from-accent via-orange-600 to-orange-700 text-white font-bold rounded-full shadow-glow"
            style={{
              width: size,
              height: size,
              zIndex: visibleAvatars.length + 1,
              fontSize: size * 0.32,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ 
              delay: 0.2, 
              duration: 0.3, 
              type: "spring",
              stiffness: 300 
            }}
            whileHover={{ 
              scale: 1.05
            }}
          >
            {totalUsers}
          </motion.div>
          
          {/* Animated user avatars */}
          {visibleAvatars.map((user, idx) => (
            <motion.div
              key={user.id}
              className="rounded-full transition-all duration-300 relative overflow-hidden"
              style={{
                width: size,
                height: size,
                zIndex: visibleAvatars.length - idx,
              }}
              variants={avatarVariants}
              custom={idx}
              whileHover={{ 
                scale: 1.1,
                zIndex: 999,
                transition: { duration: 0.15 }
              }}
            >
              <motion.img
                src={user.image}
                alt={`Client ${idx + 1}`}
                width={size}
                height={size}
                className="rounded-full object-cover"
                draggable={false}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.3 }}
              />
              
              {/* Subtle glow effect on hover */}
              <motion.div
                className="absolute inset-0 rounded-full bg-white/20"
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              />
            </motion.div>
          ))}
        </div>
      </motion.div>
      
      {/* Stars and Text Section */}
      <motion.div 
        className="flex items-center gap-3"
        variants={containerVariants}
      >
        <div>
          {/* Animated stars */}
          <div className="flex items-center gap-1">
            {Array.from({ length: rating }).map((_, i) => (
              <motion.div
                key={i}
                variants={starVariants}
                custom={i}
                whileHover={{ 
                  scale: 1.1,
                  transition: { duration: 0.2 }
                }}
              >
                <Star className="w-5 h-5 fill-[#FFB800] text-[#FFB800]" />
              </motion.div>
            ))}
          </div>
          
          {/* Animated text */}
          <motion.p 
            className="text-sm font-semibold text-foreground dark:text-white mt-1"
            variants={textVariants}
          >
            {t('hero.trustedClients', { rating })}
          </motion.p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export { TrustSignals };
