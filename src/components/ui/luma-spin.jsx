export const LumaSpin = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "w-[40px]",
    md: "w-[65px]",
    lg: "w-[90px]",
  };

  return (
    <>
      <style>{`
        @keyframes loaderAnim {
          0% { inset: 0 35px 35px 0; }
          12.5% { inset: 0 35px 0 0; }
          25% { inset: 35px 35px 0 0; }
          37.5% { inset: 35px 0 0 0; }
          50% { inset: 35px 0 0 35px; }
          62.5% { inset: 0 0 0 35px; }
          75% { inset: 0 0 35px 35px; }
          87.5% { inset: 0 0 35px 0; }
          100% { inset: 0 35px 35px 0; }
        }
      `}</style>
      <div className={`relative ${sizes[size]} aspect-square ${className}`}>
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
    </>
  );
};
