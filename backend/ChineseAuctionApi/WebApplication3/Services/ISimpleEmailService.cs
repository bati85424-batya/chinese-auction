// ממשק עבור שירות המייל
public interface ISimpleEmailService
{
    //void SendWelcomeEmail(string userEmail);

    void SendEmail(string to, string subject, string body);

}

// ממשק עבור שירות האבטחה
public interface IAuthService
{

    string HashPassword(string password);
    bool VerifyPassword(string password, string hash);


}