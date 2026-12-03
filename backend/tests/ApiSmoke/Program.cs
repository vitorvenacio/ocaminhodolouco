using System.Net;
using System.Text.Json;

var origin = args.Length == 1 ? args[0] : "http://127.0.0.1:18081";
using var client = new HttpClient { BaseAddress = new Uri(origin), Timeout = TimeSpan.FromSeconds(10) };
using var status = await client.GetAsync("/");
status.EnsureSuccessStatusCode();
using var body = JsonDocument.Parse(await status.Content.ReadAsStringAsync());
if (body.RootElement.GetProperty("status").GetString() != "ok")
    throw new Exception("API status contract failed");
using var health = await client.GetAsync("/health");
health.EnsureSuccessStatusCode();
using var missing = await client.GetAsync("/not-an-endpoint");
if (missing.StatusCode != HttpStatusCode.NotFound)
    throw new Exception("Unknown API routes must return 404");
using var cors = new HttpRequestMessage(HttpMethod.Get, "/");
cors.Headers.Add("Origin", "https://untrusted.invalid");
using var response = await client.SendAsync(cors);
if (response.Headers.Contains("Access-Control-Allow-Origin"))
    throw new Exception("Unexpected cross-origin access");
Console.WriteLine("PASS: API status JSON, health, 404 and no permissive CORS (4 assertions).");
