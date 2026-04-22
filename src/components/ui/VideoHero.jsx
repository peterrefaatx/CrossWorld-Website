import { motion } from "framer-motion";

function VideoHero({ 
  videoSrc, 
  title, 
  titleAccent, 
  stats = [],
  fallbackImage 
}) {
  return (
    <section className="relative pt-32 pb-16 lg:pt-48 lg:pb-24 overflow-hidden h-screen flex items-center">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          poster={fallbackImage}
        >
          <source src={videoSrc} type="video/mp4" />
          {/* Fallback to image if video doesn't load */}
          <img 
            src={fallbackImage} 
            alt={title}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </video>
        
        {/* Overlay gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/60 to-background/90" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-transparent to-background/70" />
        <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] bg-[length:32px_32px] opacity-[0.03]" />
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10 w-full">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <motion.h1 
            className="font-cairo text-6xl sm:text-7xl lg:text-8xl xl:text-9xl font-extrabold text-white mb-8 drop-shadow-2xl text-center leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            {title}
            {titleAccent && (
              <>
                <br className="mb-4" />
                <span className="text-accent inline-block mt-6">{titleAccent}</span>
              </>
            )}
          </motion.h1>
          
          {stats.length > 0 && (
            <motion.div 
              className="flex flex-col lg:grid lg:grid-cols-3 gap-6 lg:gap-12 mt-8 pt-6 border-t border-white/20"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              {stats.map((s, i) => (
                <motion.div 
                  key={i}
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.5 + i * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                >
                  <motion.div 
                    className="font-cairo text-2xl lg:text-3xl font-bold text-accent drop-shadow-[0_0_20px_rgba(234,88,12,0.6)] mb-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.6 + i * 0.1 }}
                  >
                    {s.value}
                  </motion.div>
                  <div className="text-xs lg:text-sm font-cairo font-medium text-white leading-tight">{s.label}</div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

export default VideoHero;
