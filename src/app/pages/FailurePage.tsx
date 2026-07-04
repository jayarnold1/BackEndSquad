import { AlertTriangle, RefreshCw, Home, Wifi } from "lucide-react";
import { Button } from "../components/ui/button";
import { Link } from "react-router";

type FailurePageProps = {
  onRetry?: () => void;
  title?: string;
  message?: string;
};

export default function FailurePage({
  onRetry,
  title = "Something went wrong",
  message = "We couldn't load the data. Please check your internet connection and try again.",
}: FailurePageProps) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center space-y-5 max-w-sm">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="text-red-500 w-8 h-8" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">{title}</h1>
          <p className="text-sm text-gray-500 leading-relaxed">{message}</p>
        </div>
        <div className="flex items-center gap-2 justify-center text-xs text-gray-400">
          <Wifi className="w-3 h-3" />
          Check your connection and try again
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          {onRetry && (
            <Button onClick={onRetry} className="bg-[#7CB7C5] hover:bg-[#6AA6B4] gap-2">
              <RefreshCw className="w-4 h-4" /> Retry
            </Button>
          )}
          <Button variant="outline" asChild className="gap-2">
            <Link to="/">
              <Home className="w-4 h-4" /> Go to Homepage
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
