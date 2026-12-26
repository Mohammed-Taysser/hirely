import { useMemo, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Coins,
  Gift,
  TrendingUp,
  Users,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  History,
  Award,
  Filter,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  loyaltyApi,
  type LoyaltyAdminTransactionDto,
  type LoyaltyAdminUserBalanceDto,
} from "@/lib/api/loyalty.api";
import { ApiError } from "@/lib/api/http";

interface UserBalance {
  id: string;
  name: string;
  email: string;
  tier: "free" | "pro" | "premium";
  points: number;
  lifetimePoints: number;
  lastActivity: Date;
}

interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: "earned" | "redeemed" | "bonus" | "expired";
  points: number;
  description: string;
  createdAt: Date;
}

interface Redemption {
  id: string;
  userId: string;
  userName: string;
  reward: string;
  pointsCost: number;
  status: "pending" | "completed";
  redeemedAt: Date;
}

const EMPTY_USERS: UserBalance[] = [];
const EMPTY_TRANSACTIONS: Transaction[] = [];

const tierColors = {
  free: "bg-secondary text-secondary-foreground",
  pro: "bg-primary/20 text-primary",
  premium: "bg-amber-500/20 text-amber-600",
};

const mapUserBalanceDto = (user: LoyaltyAdminUserBalanceDto): UserBalance => ({
  id: user.userId,
  name: user.userName,
  email: user.userEmail,
  tier: user.tier,
  points: Number(user.balance),
  lifetimePoints: Number(user.lifetimePoints),
  lastActivity: user.lastActivityAt ? new Date(user.lastActivityAt) : new Date(),
});

const mapTransactionDto = (transaction: LoyaltyAdminTransactionDto): Transaction => ({
  id: transaction.id,
  userId: transaction.userId,
  userName: transaction.userName,
  type: transaction.type,
  points: Number(transaction.amount),
  description: transaction.description,
  createdAt: new Date(transaction.createdAt),
});

export default function LoyaltyPoints() {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [awardDialogOpen, setAwardDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserBalance | null>(null);
  const [bonusPoints, setBonusPoints] = useState("");
  const [bonusReason, setBonusReason] = useState("");

  const usersQuery = useQuery({
    queryKey: ["loyalty", "admin", "balances"],
    queryFn: async () => {
      const balances = await loyaltyApi.adminListBalances();
      return balances.map(mapUserBalanceDto);
    },
  });

  const transactionsQuery = useQuery({
    queryKey: ["loyalty", "admin", "transactions"],
    queryFn: async () => {
      const transactions = await loyaltyApi.adminListTransactions();
      return transactions.map(mapTransactionDto);
    },
  });

  const adjustBalanceMutation = useMutation({
    mutationFn: (input: { userId: string; points: number; reason: string }) =>
      loyaltyApi.adminAdjustBalance(input),
    onSuccess: () => {
      toast.success("Points awarded");
      void queryClient.invalidateQueries({ queryKey: ["loyalty", "admin", "balances"] });
      void queryClient.invalidateQueries({ queryKey: ["loyalty", "admin", "transactions"] });
      setAwardDialogOpen(false);
      setSelectedUser(null);
      setBonusPoints("");
      setBonusReason("");
    },
    onError: (error: unknown) => {
      toast.error(
        error instanceof ApiError || error instanceof Error
          ? error.message
          : "Failed to award points",
      );
    },
  });

  const users = usersQuery.data ?? EMPTY_USERS;
  const transactions = transactionsQuery.data ?? EMPTY_TRANSACTIONS;

  const redemptions = useMemo<Redemption[]>(
    () =>
      transactions
        .filter((transaction) => transaction.type === "redeemed")
        .map((transaction) => ({
          id: transaction.id,
          userId: transaction.userId,
          userName: transaction.userName,
          reward: transaction.description,
          pointsCost: Math.abs(transaction.points),
          status: "completed",
          redeemedAt: transaction.createdAt,
        })),
    [transactions],
  );

  const totalPoints = users.reduce((sum, user) => sum + user.points, 0);
  const totalRedemptions = redemptions.length;
  const pendingRedemptions = 0;

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTier = tierFilter === "all" || user.tier === tierFilter;
    return matchesSearch && matchesTier;
  });

  const handleAwardPoints = () => {
    const points = Number.parseInt(bonusPoints, 10);
    if (!selectedUser || Number.isNaN(points) || points <= 0) {
      toast.error("Please enter valid points amount");
      return;
    }

    adjustBalanceMutation.mutate({
      userId: selectedUser.id,
      points,
      reason: bonusReason.trim() || "Manual award",
    });
  };

  const openAwardDialog = (user: UserBalance) => {
    setSelectedUser(user);
    setAwardDialogOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Loyalty Points Management</h1>
          <p className="text-muted-foreground mt-1">
            View balances, award bonus points, and track redemption history.
          </p>
        </div>

        {(usersQuery.isError || transactionsQuery.isError) && (
          <Card variant="flat" className="border-destructive/30">
            <CardContent className="py-4 text-sm text-destructive">
              {usersQuery.error instanceof ApiError || usersQuery.error instanceof Error
                ? usersQuery.error.message
                : transactionsQuery.error instanceof ApiError || transactionsQuery.error instanceof Error
                  ? transactionsQuery.error.message
                  : "Failed to load loyalty admin data"}
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Points in Circulation</CardTitle>
              <Coins className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalPoints.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">Across {users.length} users</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Completed Redemptions</CardTitle>
              <Gift className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRedemptions}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Redemptions</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingRedemptions}</div>
              <p className="text-xs text-muted-foreground">Awaiting processing</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Points/User</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length > 0 ? Math.round(totalPoints / users.length) : 0}</div>
              <p className="text-xs text-muted-foreground">Current balance</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="balances" className="space-y-4">
          <TabsList>
            <TabsTrigger value="balances" className="gap-2">
              <Users className="h-4 w-4" />
              User Balances
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <History className="h-4 w-4" />
              Transaction History
            </TabsTrigger>
            <TabsTrigger value="redemptions" className="gap-2">
              <Gift className="h-4 w-4" />
              Redemptions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="balances" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <CardTitle>All User Balances</CardTitle>
                    <CardDescription>View and manage loyalty points for all users</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search users..."
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        className="pl-10 w-[200px]"
                      />
                    </div>
                    <Select value={tierFilter} onValueChange={setTierFilter}>
                      <SelectTrigger className="w-[130px]">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter tier" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Tiers</SelectItem>
                        <SelectItem value="free">Free</SelectItem>
                        <SelectItem value="pro">Pro</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {usersQuery.isLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Tier</TableHead>
                        <TableHead className="text-right">Current Points</TableHead>
                        <TableHead className="text-right">Lifetime Points</TableHead>
                        <TableHead>Last Activity</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((user) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{user.name}</p>
                              <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={tierColors[user.tier]}>{user.tier.toUpperCase()}</Badge>
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {user.points.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground">
                            {user.lifetimePoints.toLocaleString()}
                          </TableCell>
                          <TableCell>{format(user.lastActivity, "MMM d, yyyy")}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="outline" onClick={() => openAwardDialog(user)}>
                              <Plus className="h-4 w-4 mr-1" />
                              Award
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Transaction History</CardTitle>
                <CardDescription>All points earned, redeemed, and awarded</CardDescription>
              </CardHeader>
              <CardContent>
                {transactionsQuery.isLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead className="text-right">Points</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((transaction) => (
                        <TableRow key={transaction.id}>
                          <TableCell>{format(transaction.createdAt, "MMM d, yyyy HH:mm")}</TableCell>
                          <TableCell className="font-medium">{transaction.userName}</TableCell>
                          <TableCell>
                            <Badge
                              variant={
                                transaction.type === "redeemed"
                                  ? "destructive"
                                  : transaction.type === "bonus"
                                    ? "default"
                                    : "secondary"
                              }
                            >
                              {transaction.type === "earned" && <TrendingUp className="h-3 w-3 mr-1" />}
                              {transaction.type === "redeemed" && (
                                <ArrowDownRight className="h-3 w-3 mr-1" />
                              )}
                              {transaction.type === "bonus" && <Award className="h-3 w-3 mr-1" />}
                              {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{transaction.description}</TableCell>
                          <TableCell
                            className={`text-right font-medium ${transaction.points > 0 ? "text-green-600" : "text-red-600"}`}
                          >
                            {transaction.points > 0 ? "+" : ""}
                            {transaction.points}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="redemptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Redemption History</CardTitle>
                <CardDescription>All point redemptions and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Reward</TableHead>
                      <TableHead className="text-right">Points Cost</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {redemptions.map((redemption) => (
                      <TableRow key={redemption.id}>
                        <TableCell>{format(redemption.redeemedAt, "MMM d, yyyy")}</TableCell>
                        <TableCell className="font-medium">{redemption.userName}</TableCell>
                        <TableCell>{redemption.reward}</TableCell>
                        <TableCell className="text-right">{redemption.pointsCost}</TableCell>
                        <TableCell>
                          <Badge
                            variant={redemption.status === "completed" ? "default" : "secondary"}
                          >
                            {redemption.status.charAt(0).toUpperCase() + redemption.status.slice(1)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={awardDialogOpen} onOpenChange={setAwardDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Award Bonus Points</DialogTitle>
              <DialogDescription>Award bonus points to {selectedUser?.name}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="points">Points to Award</Label>
                <Input
                  id="points"
                  type="number"
                  placeholder="100"
                  value={bonusPoints}
                  onChange={(event) => setBonusPoints(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reason">Reason (optional)</Label>
                <Textarea
                  id="reason"
                  placeholder="e.g., Loyalty reward, referral bonus..."
                  value={bonusReason}
                  onChange={(event) => setBonusReason(event.target.value)}
                />
              </div>
              {selectedUser && (
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-sm text-muted-foreground">Current Balance</p>
                  <p className="text-2xl font-bold">{selectedUser.points.toLocaleString()} pts</p>
                  {bonusPoints && Number.parseInt(bonusPoints, 10) > 0 && (
                    <p className="text-sm text-green-600 mt-1">
                      <ArrowUpRight className="h-3 w-3 inline mr-1" />
                      New balance:{" "}
                      {(selectedUser.points + Number.parseInt(bonusPoints, 10)).toLocaleString()} pts
                    </p>
                  )}
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAwardDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAwardPoints} disabled={adjustBalanceMutation.isPending}>
                {adjustBalanceMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                <Plus className="h-4 w-4 mr-2" />
                Award Points
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
