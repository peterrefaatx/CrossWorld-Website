export default function LoadingSpinner({ text = "جاري التحميل..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin mb-4" />
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}
