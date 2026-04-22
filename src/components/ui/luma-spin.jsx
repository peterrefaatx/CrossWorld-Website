export const LumaSpin = ({ size = "md", className = "" }) => {
  const sizes = {
    sm: "w-[40px]",
    md: "w-[65px]",
    lg: "w-[90px]",
  };

  return (
    <div className={`relative ${sizes[size]} aspect-square ${className}`}>
      <span className="absolute inset-0 rounded-[50px] animate-loaderAnim shadow-[inset_0_0_0_3px] shadow-accent" />
      <span className="absolute inset-0 rounded-[50px] animate-loaderAnim [animation-delay:-1.25s] shadow-[inset_0_0_0_3px] shadow-accent" />
    </div>
  );
};
