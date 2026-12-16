using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;

class Installer : Form {
    readonly TextBox folder = new TextBox(), log = new TextBox();
    readonly Panel controls = new Panel();
    bool busy;
    Installer() {
        Text = "Path of Exile 2  •  Việt hóa";
        Font = new Font("Segoe UI", 10);
        ClientSize = new Size(665,390);
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        controls.SetBounds(16,12,635,160);
        Controls.Add(controls);
        var label = new Label { Text="Chọn thư mục game chứa Bundles2 và Art. Đóng game và dừng cập nhật trước khi cài." };
        label.SetBounds(0,0,630,48);
        controls.Controls.Add(label);
        folder.SetBounds(0,50,494,30);
        controls.Controls.Add(folder);
        Button browse = Add("Chọn thư mục…",504,46,126);
        browse.Click += delegate {
            using(var picker = new FolderBrowserDialog {Description="Thư mục Path of Exile 2",ShowNewFolderButton=false})
                if(picker.ShowDialog()==DialogResult.OK) folder.Text=picker.SelectedPath;
        };
        Add("Kiểm tra",0,96,145).Click += delegate { Start("check"); };
        Add("Cài Việt hóa",155,96,220).Click += delegate { Start("install"); };
        Add("Khôi phục bản gốc",385,96,245).Click += delegate { Start("restore"); };
        log.SetBounds(16,166,630,205);
        log.Multiline=true; log.ReadOnly=true; log.ScrollBars=ScrollBars.Vertical;
        log.Text="Bản dịch không chính thức cho Epic Games Store. Cần khoảng 11 GB trống nếu thư mục tạm và game cùng ổ. Bản sao lưu được giữ cạnh thư mục game.";
        Controls.Add(log);
        FormClosing += (s,e)=>{e.Cancel=busy;};
    }
    Button Add(string text,int x,int y,int width) {
        Button b=new Button{Text=text}; b.SetBounds(x,y,width,38);controls.Controls.Add(b);return b;
    }
    async void Start(string mode) {
        string path=folder.Text.Trim().Trim('"');
        if(!Directory.Exists(path)){MessageBox.Show("Hãy chọn đúng thư mục game.");return;}
        if(mode!="check" && MessageBox.Show((mode=="install"?"Sao lưu và cài Việt hóa":"Khôi phục game gốc")+" tại:\n"+path+
          "\n\nChỉ tiếp tục khi game đã đóng và launcher không cập nhật. Thay đổi tài nguyên có thể vi phạm điều khoản của nhà phát hành.",
          Text,MessageBoxButtons.YesNo,MessageBoxIcon.Warning,MessageBoxDefaultButton.Button2)!=DialogResult.Yes)return;
        busy=true;controls.Enabled=false;log.Text="Đang chuẩn bị…\r\n";
        try {
            int code=await Task.Run(()=>Run(mode,path,s=>Invoke(new Action(()=>log.AppendText(s+"\r\n")))));
            if(code!=0)log.AppendText("Không hoàn tất. Xem thông báo bên trên.\r\n");
        } finally {busy=false;controls.Enabled=true;}
    }
    static int Run(string mode,string path,Action<string> show) {
        string tmp=Path.Combine(Path.GetTempPath(),"poe2vi-"+Guid.NewGuid().ToString("N"));
        try {
            path=Path.GetFullPath(path).TrimEnd('\\','/');
            if(path.Contains("\"") || !File.Exists(Path.Combine(path,@"Bundles2\_.index.bin")) || !Directory.Exists(Path.Combine(path,"Art")))
                throw new Exception("Không tìm thấy Bundles2\\_.index.bin và Art trong thư mục đã chọn.");
            Directory.CreateDirectory(tmp);
            using(var zip=new ZipArchive(Assembly.GetExecutingAssembly().GetManifestResourceStream("payload")))
                zip.ExtractToDirectory(tmp);
            var info=new ProcessStartInfo(Path.Combine(tmp,"node.exe"),"apply.mjs "+mode+" \""+path+"\""){
                WorkingDirectory=tmp, UseShellExecute=false,CreateNoWindow=true,RedirectStandardOutput=true,RedirectStandardError=true,
                StandardOutputEncoding=Encoding.UTF8,StandardErrorEncoding=Encoding.UTF8
            };
            info.EnvironmentVariables.Remove("NODE_OPTIONS");
            info.EnvironmentVariables.Remove("NODE_PATH");
            using(var p=new Process{StartInfo=info}){
                DataReceivedEventHandler line=(s,e)=>{if(e.Data!=null)show(e.Data);};
                p.OutputDataReceived+=line;p.ErrorDataReceived+=line;
                p.Start();p.BeginOutputReadLine();p.BeginErrorReadLine();p.WaitForExit();return p.ExitCode;
            }
        } catch(Exception ex){show(ex.Message);return 1;}
        finally {try{if(Directory.Exists(tmp))Directory.Delete(tmp,true);}catch{show("Còn thư mục tạm: "+tmp);}}
    }
    [STAThread]
    static int Main(string[] args) {
        using(var guard=new System.Threading.Mutex(false,"Local\\PoE2VietHoaInstaller")){
            try {
                if(!guard.WaitOne(0)){
                    if(args.Length==0)MessageBox.Show("Trình cài đang chạy.");
                    return 2;
                }
            }catch(System.Threading.AbandonedMutexException){}
            if(args.Length==2 && (args[0]=="check"||args[0]=="install"||args[0]=="restore")){
                using(var output=new StreamWriter(Console.OpenStandardOutput(),new UTF8Encoding(false)){AutoFlush=true})
                    return Run(args[0],args[1],output.WriteLine);
            }
            if(args.Length!=0)return 2;
            Application.EnableVisualStyles();Application.Run(new Installer());return 0;
        }
    }
}
