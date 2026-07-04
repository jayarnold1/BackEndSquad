import { Loader2 } from "lucide-react";

type LoadingScreenProps = {
  message?: string;
  fullPage?: boolean;
};

export default function LoadingScreen({ message = "Loading...", fullPage = true }: LoadingScreenProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${fullPage ? 'min-h-[60vh]' : 'py-12'}`}>
      <div className="relative">
        <div className="w-16 h-16 bg-[#7CB7C5]/20 rounded-full flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-[#7CB7C5] animate-spin" />
        </div>
        <div className="absolute inset-0 w-16 h-16 border-4 border-[#7CB7C5]/30 rounded-full animate-ping" />
      </div>
      <p className="text-slate-500 font-medium text-sm animate-pulse">{message}</p>
    </div>
  );
}
