"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";
import type { CreditPack } from "@fitflix/api-client";
import { Box, Typography, Chip, Dialog, DialogContent } from "@mui/material";
import {
  Card,
  Button,
  StatusPill,
  DataTable,
  PageContainer,
  Spinner,
  useToast,
  type DataTableColumn,
  type StatusType,
} from "@fitflix/ui";

const STATUS_MAP: Record<string, { label: string; status: StatusType }> = {
  PENDING: { label: "Pending", status: "warning" },
  APPROVED: { label: "Approved", status: "success" },
  REJECTED: { label: "Rejected", status: "error" },
};

export default function CreditsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [processing, setProcessing] = useState(false);
  const [processingPack, setProcessingPack] = useState<string | null>(null);

  const { data: balance, isLoading: balanceLoading } = useQuery({
    queryKey: ["balance"],
    queryFn: () => api.ledger.getBalance(),
  });

  const { data: packs, isLoading: packsLoading } = useQuery({
    queryKey: ["credit-packs"],
    queryFn: () => api.ledger.getCreditPacks(),
  });

  const { data: purchases, isLoading: purchasesLoading } = useQuery({
    queryKey: ["purchases"],
    queryFn: () => api.ledger.getPurchases(),
  });

  const handleBuy = async (pack: CreditPack) => {
    setProcessingPack(pack.name);
    setProcessing(true);

    try {
      // Simulate payment processing with a 2s delay
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await api.ledger.buyCredits(pack.id);

      setProcessing(false);
      setProcessingPack(null);

      showToast({ message: `Payment successful! ${pack.credits} credits added to your account.`, type: "success" });
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
      queryClient.invalidateQueries({ queryKey: ["balance"] });
    } catch {
      setProcessing(false);
      setProcessingPack(null);
      showToast({ message: "Payment failed. Please try again.", type: "error" });
    }
  };

  const columns: DataTableColumn<Record<string, any>>[] = [
    {
      id: "packName",
      label: "Pack",
      render: (row) => row.packName,
    },
    {
      id: "credits",
      label: "Credits",
      render: (row) => row.credits,
    },
    {
      id: "priceEur",
      label: "Price",
      render: (row) => `\u20AC${(row.priceEur / 100).toFixed(2)}`,
    },
    {
      id: "status",
      label: "Status",
      render: (row) => {
        const mapped = STATUS_MAP[row.status] ?? { label: row.status, status: "neutral" as StatusType };
        return <StatusPill status={mapped.status} label={mapped.label} pulse={row.status === "PENDING"} />;
      },
    },
    {
      id: "createdAt",
      label: "Date",
      render: (row) =>
        new Date(row.createdAt).toLocaleDateString("en-IE", {
          day: "numeric",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
    },
  ];

  if (balanceLoading || packsLoading) {
    return (
      <PageContainer>
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <Spinner />
        </Box>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
        Credits
      </Typography>

      {/* Current Balance */}
      <Card
        sx={{
          mb: 4,
          background: (theme) =>
            `linear-gradient(135deg, ${theme.palette.primary.main}15 0%, ${theme.palette.primary.main}05 100%)`,
          border: (theme) => `1px solid ${theme.palette.primary.main}30`,
        }}
      >
        <Box sx={{ textAlign: "center", py: 2 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Your Credit Balance
          </Typography>
          <Typography
            variant="h2"
            sx={{
              fontFamily: '"Sora", "Inter", sans-serif',
              fontWeight: 700,
              background: (theme) =>
                `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {balance?.credits ?? 0}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Available for bookings
          </Typography>
        </Box>
      </Card>

      {/* Credit Packs */}
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
        Buy Credit Packs
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr 1fr" },
          gap: 3,
          mb: 5,
        }}
      >
        {packs?.map((pack: CreditPack) => (
          <Card
            key={pack.id}
            sx={{
              position: "relative",
              textAlign: "center",
              border: (theme) =>
                pack.badge
                  ? `2px solid ${theme.palette.primary.main}`
                  : `1px solid ${theme.palette.divider}`,
            }}
          >
            {pack.badge && (
              <Chip
                label={pack.badge}
                color="primary"
                size="small"
                sx={{
                  position: "absolute",
                  top: -12,
                  left: "50%",
                  transform: "translateX(-50%)",
                  fontWeight: 600,
                }}
              />
            )}
            <Box sx={{ pt: pack.badge ? 2 : 0 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                {pack.name}
              </Typography>
              <Typography
                variant="h3"
                sx={{
                  fontFamily: '"Sora", "Inter", sans-serif',
                  fontWeight: 700,
                  mb: 0.5,
                }}
              >
                {pack.credits}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                credits
              </Typography>
              <Typography
                variant="h5"
                color="primary"
                sx={{ fontWeight: 600, mb: 2 }}
              >
                {pack.priceLabel}
              </Typography>
              <Button
                variant={pack.badge ? "contained" : "outlined"}
                fullWidth
                onClick={() => handleBuy(pack)}
                disabled={processing}
              >
                Buy Now
              </Button>
            </Box>
          </Card>
        ))}
      </Box>

      {/* Purchase History */}
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 3 }}>
        Purchase History
      </Typography>

      {purchasesLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <Spinner />
        </Box>
      ) : !purchases || purchases.length === 0 ? (
        <Card>
          <Typography color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
            No purchases yet. Buy a credit pack above to get started!
          </Typography>
        </Card>
      ) : (
        <DataTable columns={columns} rows={purchases} rowKey="id" />
      )}

      {/* Processing overlay */}
      <Dialog open={processing} PaperProps={{ sx: { borderRadius: 3, px: 4, py: 3 } }}>
        <DialogContent sx={{ textAlign: "center" }}>
          <Spinner />
          <Typography variant="h6" sx={{ mt: 2, fontWeight: 600 }}>
            Processing Payment
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Completing your purchase of {processingPack}...
          </Typography>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
