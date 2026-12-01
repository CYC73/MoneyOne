
type WalletHeroProps = {
  balance: string;
};

export function WalletHero({ balance }: WalletHeroProps) {
  return (
    <div className="mo-wallet-scene">

      {/* Floating Decorations */}
      <div className="mo-wallet-coin mo-wallet-coin-one">
        $
      </div>

      <div className="mo-wallet-coin mo-wallet-coin-two">
        $
      </div>

      <div className="mo-wallet-sparkle mo-wallet-sparkle-one">
        ✦
      </div>

      <div className="mo-wallet-sparkle mo-wallet-sparkle-two">
        ✧
      </div>

      {/* Main Wallet */}
      <div className="mo-wallet">
        <div className="mo-wallet-back" />

        <div className="mo-wallet-body">
          <div className="mo-wallet-label">
            MONEYONE WALLET
          </div>

          <div className="mo-wallet-balance">
            {balance}
          </div>

          <div className="mo-wallet-chip">
            <div className="mo-wallet-chip-line" />
            <div className="mo-wallet-chip-line" />
          </div>

          <div className="mo-wallet-pocket">
            <div className="mo-wallet-button" />
          </div>
        </div>
      </div>

    </div>
  );
}
