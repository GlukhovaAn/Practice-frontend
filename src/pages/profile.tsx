import { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "../components/layout/sidebar";
import { Header } from "../components/layout/header";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { Alert, AlertDescription } from "../components/ui/alert";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { Upload, User, Mail, Shield } from "lucide-react";

export default function Profile() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    username: user?.username || "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("PUT", "/api/users/profile", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Профиль обновлен!",
        description: "Ваша информация успешно сохранена.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
    onError: (error) => {
      toast({
        title: "Ошибка обновления профиля.",
        description: error.message,
        variant: "разрушительный",
      });
    },
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await apiRequest("POST", "/api/users/avatar", formData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Обновленный аватар!",
        description: "Ваша фотография профиля была успешно изменена.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
    onError: (error) => {
      toast({
        title: "Ошибка отправки аватарки.",
        description: error.message,
        variant: "разрушительный",
      });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: typeof passwordData) => {
      const response = await apiRequest(
        "PUT",
        "/api/users/change-password",
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Пароль изменен!",
        description: "Ваш пароль успешно изменен.",
      });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    },
    onError: (error) => {
      toast({
        title: " Ошибка при смене пароля.",
        description: error.message,
        variant: "разрушительный",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadAvatarMutation.mutate(file);
    }
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: "Ошибка проверки",
        description: "Новый пароль и подтверждение не совпадают.",
        variant: "разрушительный",
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: "Ошибка проверки",
        description: "Новый пароль должен быть длиной не менее 6 символов.",
        variant: "разрушительный",
      });
      return;
    }

    changePasswordMutation.mutate(passwordData);
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-purple-500 text-white";
      case "tutor":
        return "bg-primary text-white";
      case "student":
        return "bg-secondary text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Administrador";
      case "tutor":
        return "Tutor";
      case "student":
        return "Aluno";
      default:
        return role;
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="flex-1 lg:ml-64">
        <Header title="Профиль" onMenuClick={() => setSidebarOpen(true)} />

        <div className="p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Profile Header */}
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Мой профиль
              </h1>
              <p className="text-gray-600">
             
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Avatar Section */}
              <div className="lg:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle>Фотография профиля</CardTitle>
                    <CardDescription>
                    Обновите фотографию своего профиля.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <div className="relative inline-block">
                      <Avatar className="w-32 h-32 mx-auto mb-4">
                        <AvatarImage src={user?.avatar} />
                        <AvatarFallback className="text-2xl">
                          {user?.firstName?.[0]}
                          {user?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>

                      <Label
                        htmlFor="avatar-upload"
                        className="absolute bottom-0 right-1/2 translate-x-1/2 translate-y-2 cursor-pointer"
                      >
                        <div className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors">
                          <Upload className="w-5 h-5" />
                        </div>
                        <Input
                          id="avatar-upload"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileChange}
                          disabled={uploadAvatarMutation.isPending}
                        />
                      </Label>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">
                        {user?.firstName} {user?.lastName}
                      </h3>
                      <div
                        className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getRoleBadgeColor(
                          user?.role || ""
                        )}`}
                      >
                        {getRoleLabel(user?.role || "")}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Account Info */}
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Информация об учетной записи</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Персональная информация</p>
                        <p className="font-medium">{user?.username}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">{user?.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Shield className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Тип счета</p>
                        <p className="font-medium">
                          {getRoleLabel(user?.role || "")}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Profile Form */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Персональная информация</CardTitle>
                    <CardDescription>
                   
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="firstName">Имя</Label>
                          <Input
                            id="firstName"
                            type="text"
                            value={formData.firstName}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                firstName: e.target.value,
                              })
                            }
                            placeholder="Ваше имя"
                          />
                        </div>
                        <div>
                          <Label htmlFor="lastName">Фамилия</Label>
                          <Input
                            id="lastName"
                            type="text"
                            value={formData.lastName}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                lastName: e.target.value,
                              })
                            }
                            placeholder="Ваша фамилия"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          placeholder="имя..email.com"
                        />
                      </div>

                      <div>
                        <Label htmlFor="username">Имя пользователя</Label>
                        <Input
                          id="username"
                          type="text"
                          value={formData.username}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              username: e.target.value,
                            })
                          }
                          placeholder="Имя пользователя"
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={updateProfileMutation.isPending}
                        >
                          {updateProfileMutation.isPending
                            ? "SСохранение..."
                            : "Сохранить изменения"}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                {/* Change Password Card */}
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>Изменить пароль</CardTitle>
                    <CardDescription>
                  
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="currentPassword">Текущий пароль</Label>
                        <Input
                          id="currentPassword"
                          type="password"
                          value={passwordData.currentPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              currentPassword: e.target.value,
                            })
                          }
                          placeholder="Введите ваш текущий пароль."
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="newPassword">Новый пароль</Label>
                        <Input
                          id="newPassword"
                          type="password"
                          value={passwordData.newPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              newPassword: e.target.value,
                            })
                          }
                          placeholder="Введите новый парольa"
                          required
                          minLength={6}
                        />
                      </div>

                      <div>
                        <Label htmlFor="confirmPassword">
                        Подтвердите новый пароль
                        </Label>
                        <Input
                          id="confirmPassword"
                          type="password"
                          value={passwordData.confirmPassword}
                          onChange={(e) =>
                            setPasswordData({
                              ...passwordData,
                              confirmPassword: e.target.value,
                            })
                          }
                          placeholder="Подтвердите новый пароль."
                          required
                          minLength={6}
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          disabled={changePasswordMutation.isPending}
                          variant="outline"
                        >
                          {changePasswordMutation.isPending
                            ? "Изменение..."
                            : "Изменить пароль"}
                        </Button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
