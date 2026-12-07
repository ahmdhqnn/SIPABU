import { Head, useForm } from '@inertiajs/react';
import { Loader2, LogIn } from 'lucide-react';
import { AuthLayout } from '@/layouts/auth-layout';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/login');
    };

    return (
        <>
            <Head title="Login Petugas Keuangan" />
            <AuthLayout>
                <Card className="border-border bg-background/95">
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">Masuk Administrasi Keuangan</CardTitle>
                        <CardDescription>
                            Gunakan akun resmi Bagian Keuangan UNSAP untuk memverifikasi antrean slip
                            rekening penerima BJB atau BNI.
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
<fieldset disabled={form.processing} className="min-w-0 space-y-4">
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
                                        <span>Memeriksa akun...</span>
                                    </>
                                ) : (
                                    <>
                                        <LogIn className="size-4" />
                                        <span>Masuk</span>
                                    </>
                                )}
                            </Button>
                        </fieldset>
</form>
                    </CardContent>


                </Card>
            </AuthLayout>
        </>
    );
}
