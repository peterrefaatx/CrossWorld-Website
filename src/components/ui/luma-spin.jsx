export const LumaSpin = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "w-[40px]",
    md: "w-[65px]",
    lg: "w-[90px]",
  };

  return (
    <div className={`relative ${sizes[size]} aspect-square ${className}`} style={{ willChange: 'auto' }}>
      <span 
        className="absolute inset-0 rounded-[50px] shadow-[inset_0_0_0_3px] shadow-accent" 
        style={{ 
          animation: 'loaderAnim 2.5s infinite ease-in-out',
          willChange: 'inset'
        }}
      />
      <span 
        className="absolute inset-0 rounded-[50px] shadow-[inset_0_0_0_3px] shadow-accent" 
        style={{ 
          animation: 'loaderAnim 2.5s infinite ease-in-out',
          animationDelay: '-1.25s',
          willChange: 'inset'
        }}
      />
    </div>
  );
};
