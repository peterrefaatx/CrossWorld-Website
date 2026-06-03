const ParticleBackground = ({ imageUrl = '/images/headerhome.jpg', intensity = 'medium' }) => {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden">
      {/* Background Image */}
      <img
        src={imageUrl}
        alt="Background"
        className="absolute inset-0 w-full h-full object-cover"
        loading="eager"
      />
      
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-[#0a1929]/85" />
      
      {/* Gradient overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a1929]/20 to-[#0a1929]/60" />
    </div>
  );
};

export default ParticleBackground;
