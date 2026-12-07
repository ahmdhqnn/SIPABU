import { Head, useForm } from '@inertiajs/react';
import { KeyRound, Loader2, LogIn } from 'lucide-react';
import { AuthLayout } from '@/layouts/auth-layout';
import { FormField } from '@/shared/components/form-field';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import { Separator } from '@/shared/ui/separator';
import type { UserRole } from '@/shared/types/domain';

interface DemoAccount {
    name: string;
    email: string;
    role: UserRole;
}

interface LoginPageProps {
    isLocal: boolean;
    demoAccounts: DemoAccount[];
}

export default function Login({ isLocal, demoAccounts }: LoginPageProps) {
    const form = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/login');
    };

    const fillDemoAccount = (email: string) => {
        form.setData((prev) => ({
            ...prev,
            email,
            password: 'password',
        }));
    };

    return (
        <>
            <Head title="Login Petugas Keuangan" />
            <AuthLayout>
                <Card className="border-border bg-background/95">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">Masuk Panel Internal</CardTitle>
                        <CardDescription>
                            Gunakan akun resmi Bagian Keuangan UNSAP untuk memverifikasi antrean slip
                            Bank BJB.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <FormField
                                label="Email Institusi"
                                htmlFor="email"
                                required
                                error={form.errors.email}
                            >
                                <Input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="nama@unsap.ac.id"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    required
                                />
                            </FormField>

                            <FormField
                                label="Kata Sandi"
                                htmlFor="password"
                                required
                                error={form.errors.password}
                            >
                                <Input
                                    id="password"
                                    type="password"
                                    autoComplete="current-password"
                                    placeholder="••••••••"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                    required
                                />
                            </FormField>

                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="remember"
                                    checked={form.data.remember}
                                    onCheckedChange={(val) =>
                                        form.setData('remember', Boolean(val))
                                    }
                                />
                                <label
                                    htmlFor="remember"
                                    className="cursor-pointer text-xs text-muted-foreground select-none"
                                >
                                    Ingat sesi perangkat ini
                                </label>
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                size="lg"
                                disabled={form.processing}
                            >
                                {form.processing ? (
                                    <>
                                        <Loader2 className="size-4 animate-spin" />
                                        <span>Memverifikasi Kredensial...</span>
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="size-4" />
                                        <span>Masuk ke Dashboard</span>
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>

                    {isLocal && demoAccounts && demoAccounts.length > 0 && (
                        <>
                            <Separator />
                            <CardFooter className="flex flex-col items-stretch gap-2.5 pt-5">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <span className="inline-flex items-center gap-1.5 font-medium">
                                        <KeyRound className="size-3.5" />
                                        Akun Demo Lokal
                                    </span>
                                    <span className="font-mono">sandi: password</span>
                                </div>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    {demoAccounts.map((acc) => (
                                        <Button
                                            key={acc.email}
                                            type="button"
                                            variant={
                                                form.data.email === acc.email
                                                    ? 'secondary'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            className="justify-between text-xs"
                                            onClick={() => fillDemoAccount(acc.email)}
                                        >
                                            <span className="truncate">{acc.name.split(' ')[0]}</span>
                                            <Badge
                                                variant={
                                                    acc.role === 'admin' ? 'default' : 'outline'
                                                }
                                                className="px-1.5 py-0 text-[10px]"
                                            >
                                                {acc.role === 'admin' ? 'Admin' : 'Staf'}
                                            </Badge>
                                        </Button>
                                    ))}
                                </div>
                            </CardFooter>
                        </>
                    )}
                </Card>
            </AuthLayout>
        </>
    );
}
