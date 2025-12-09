# Backend API Bağlantı Bilgileri

## API URL Yapılandırması

Backend API URL'ini ayarlamak için:

1. **Development (Geliştirme) için:**
   - Dosya: `src/environments/environment.development.ts`
   - Varsayılan: `https://localhost:7001/api`
   - Backend'inizin çalıştığı port'a göre güncelleyin

2. **Production (Canlı) için:**
   - Dosya: `src/environments/environment.ts`
   - Production API URL'inizi buraya yazın

## AuthController Endpoint'i

Backend'de `AuthController.cs` dosyasında Login endpoint'i şu şekilde olmalı:

```csharp
[HttpPost("Login")]
public IActionResult Login([FromBody] LoginRequest request)
{
    // Login logic
    return Ok(new LoginResponse 
    {
        Token = "jwt-token-here",
        RefreshToken = "refresh-token",
        User = new UserDto 
        {
            Id = "user-id",
            Email = request.Email,
            FirstName = "Ad",
            LastName = "Soyad",
            Role = "Admin"
        }
    });
}
```

## Frontend Gönderdiği Request

```json
{
  "email": "kullanici@ornek.com",
  "password": "sifre123"
}
```

## Backend Dönmesi Gereken Response

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "refresh-token-value",
  "user": {
    "id": "123",
    "email": "kullanici@ornek.com",
    "firstName": "Ahmet",
    "lastName": "Yılmaz",
    "role": "Admin"
  }
}
```

## CORS Ayarları

Backend'de CORS'u etkinleştirdiğinizden emin olun:

```csharp
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ...

app.UseCors("AllowAngular");
```

## Test Etmek İçin

1. Backend'i çalıştırın: `https://localhost:7001` (veya farklı port)
2. Angular uygulamasını başlatın: `npm start`
3. `http://localhost:4200/login` adresine gidin
4. Geçerli email ve şifre ile giriş yapın
5. Başarılı girişte `/dashboard` sayfasına yönlendirileceksiniz

## Token Yönetimi

- Token otomatik olarak `localStorage`'a kaydedilir
- Tüm HTTP isteklerine otomatik olarak `Authorization: Bearer {token}` header'ı eklenir
- Token geçersizse (401), otomatik logout ve login sayfasına yönlendirme yapılır
- Logout işlemi ile token localStorage'dan silinir

## Güvenlik Notları

⚠️ **ÖNEMLİ**: Production ortamında:
- HTTPS kullanın
- Güvenli token yönetimi uygulayın
- Token expiration sürelerini ayarlayın
- Refresh token mekanizması kullanın
