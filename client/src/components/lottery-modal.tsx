import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Ticket, Play, Trophy } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface LotteryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface LotteryResult {
  id: string;
  ticketNumber: string;
  prizeAmount: string;
  isWinner: boolean;
}

export default function LotteryModal({ open, onOpenChange }: LotteryModalProps) {
  const [gameState, setGameState] = useState<'purchase' | 'result'>('purchase');
  const [result, setResult] = useState<LotteryResult | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const playLotteryMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Utilisateur non connecté");
      
      const response = await apiRequest("POST", "/api/lottery/play", {
        userId: user.id,
      });
      
      return response.json() as Promise<LotteryResult>;
    },
    onSuccess: (data) => {
      setResult(data);
      setGameState('result');
    },
    onError: (error) => {
      toast({
        title: "Erreur",
        description: "Impossible de jouer à la loterie. Réessayez plus tard.",
        variant: "destructive",
      });
    },
  });

  const handlePlayLottery = () => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez vous connecter pour jouer à la loterie.",
        variant: "destructive",
      });
      return;
    }

    playLotteryMutation.mutate();
  };

  const handleClose = () => {
    onOpenChange(false);
    setGameState('purchase');
    setResult(null);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-primary to-accent text-white border-none" data-testid="lottery-modal">
        <DialogHeader className="text-center">
          <div className="text-6xl mb-4">🎰</div>
          <DialogTitle className="text-2xl font-poppins font-bold text-white">
            Loterie ShopLoto
          </DialogTitle>
          <p className="text-white/90">Tentez votre chance maintenant !</p>
        </DialogHeader>

        {gameState === 'purchase' && (
          <div className="space-y-6">
            {/* Game Info */}
            <div className="bg-white/20 backdrop-blur-lg rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span>Prix par ticket:</span>
                <Badge className="bg-sunny text-dark font-bold">150 XAF</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span>Gain possible:</span>
                <Badge className="bg-sunny text-dark font-bold">100-1000 XAF</Badge>
              </div>
            </div>

            {/* Probability Display */}
            <div className="bg-white/10 rounded-xl p-4">
              <h4 className="font-semibold mb-3 text-center">Probabilités de Gain</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center bg-white/20 rounded-lg p-2 text-sm">
                  <span>100-475 XAF</span>
                  <Badge className="bg-sunny text-dark">70%</Badge>
                </div>
                <div className="flex justify-between items-center bg-white/20 rounded-lg p-2 text-sm">
                  <span>475-600 XAF</span>
                  <Badge className="bg-sunny text-dark">25%</Badge>
                </div>
                <div className="flex justify-between items-center bg-white/20 rounded-lg p-2 text-sm">
                  <span>700-1000 XAF</span>
                  <Badge className="bg-sunny text-dark">5%</Badge>
                </div>
              </div>
            </div>

            <Button
              onClick={handlePlayLottery}
              disabled={playLotteryMutation.isPending}
              className="w-full bg-white text-primary py-4 rounded-xl font-semibold hover:bg-gray-100 transition duration-300 transform hover:scale-105"
              data-testid="button-play-lottery"
            >
              {playLotteryMutation.isPending ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                  En cours...
                </div>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Jouer Maintenant (150 XAF)
                </>
              )}
            </Button>
          </div>
        )}

        {gameState === 'result' && result && (
          <div className="text-center space-y-6">
            <div className="text-6xl mb-4">🎉</div>
            <div>
              <h4 className="text-2xl font-bold mb-2">Félicitations !</h4>
              <p className="text-xl mb-4">
                Vous avez gagné{" "}
                <span className="font-bold text-sunny" data-testid="text-prize-amount">
                  {parseFloat(result.prizeAmount).toLocaleString()} XAF
                </span>{" "}
                !
              </p>
              <div className="bg-white/20 rounded-lg p-3 mb-4">
                <p className="text-sm">Ticket N°: {result.ticketNumber}</p>
              </div>
            </div>
            
            <Button
              onClick={handleClose}
              className="bg-white text-primary px-6 py-3 rounded-xl font-semibold hover:bg-gray-100 transition duration-300"
              data-testid="button-close-result"
            >
              <Trophy className="w-4 h-4 mr-2" />
              Super !
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
