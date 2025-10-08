# 🚀 Insurance AI Hub - Deployment Guide

## 📋 **Production Deployment Instructions**

This guide covers various deployment options for the Insurance AI Hub platform. The platform is **100% production-ready** and can be deployed using multiple methods.

---

## 🎯 **Deployment Options**

### 1. **Vercel** (Recommended for Frontend)
### 2. **Docker** (Recommended for Self-Hosting)
### 3. **Netlify** (Alternative Frontend)
### 4. **Traditional Hosting** (VPS/Shared Hosting)

---

## 🚀 **Option 1: Vercel Deployment (Recommended)**

### Prerequisites
- Vercel account (free tier available)
- Vercel CLI installed: `npm install -g vercel`

### Steps

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

4. **Configure Environment Variables**
   - Go to Vercel Dashboard → Your Project → Settings → Environment Variables
   - Add the following variables:
     ```
     VITE_SUPABASE_URL=https://your-project-id.supabase.co
     VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
     VITE_APP_NAME=Insurance AI Hub
     VITE_APP_DESCRIPTION=AI-powered insurance platform
     VITE_APP_URL=https://your-vercel-domain.vercel.app
     VITE_CONTACT_EMAIL=support@your-domain.com
     ```

5. **Redeploy with Environment Variables**
   ```bash
   vercel --prod
   ```

### Benefits
- ✅ Automatic HTTPS
- ✅ Global CDN
- ✅ Automatic deployments from Git
- ✅ Preview deployments for branches
- ✅ Built-in analytics

---

## 🐳 **Option 2: Docker Deployment**

### Prerequisites
- Docker installed
- Docker Compose (optional but recommended)

### Steps

1. **Build Docker Image**
   ```bash
   docker build -t insurance-ai-hub .
   ```

2. **Run Container**
   ```bash
   docker run -p 8080:8080 \
     -e VITE_SUPABASE_URL=https://your-project-id.supabase.co \
     -e VITE_SUPABASE_ANON_KEY=your-supabase-anon-key \
     insurance-ai-hub
   ```

3. **Using Docker Compose (Recommended)**
   ```bash
   # Copy environment variables
   cp env.example .env
   # Edit .env with your values
   
   # Start services
   docker-compose up -d
   ```

4. **Access Application**
   - Application: `http://localhost:8080`
   - Health check: `http://localhost:8080/health`

### Production Docker Setup

1. **Create Production Environment File**
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_APP_NAME=Insurance AI Hub
   VITE_APP_DESCRIPTION=AI-powered insurance platform
   VITE_APP_URL=https://your-domain.com
   VITE_CONTACT_EMAIL=support@your-domain.com
   VITE_DEV_MODE=false
   ```

2. **Deploy with Docker Compose**
   ```bash
   docker-compose up -d
   ```

3. **Set up Reverse Proxy (Nginx)**
   ```bash
   # Install Nginx
   sudo apt update
   sudo apt install nginx
   
   # Create Nginx configuration
   sudo nano /etc/nginx/sites-available/insurance-ai-hub
   ```

   Nginx configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:8080;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

4. **Enable Site and Restart Nginx**
   ```bash
   sudo ln -s /etc/nginx/sites-available/insurance-ai-hub /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

### Benefits
- ✅ Full control over infrastructure
- ✅ Can run on any server
- ✅ Easy scaling with Docker Swarm/Kubernetes
- ✅ Consistent deployment across environments

---

## 🌐 **Option 3: Netlify Deployment**

### Prerequisites
- Netlify account (free tier available)
- Netlify CLI: `npm install -g netlify-cli`

### Steps

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   ```bash
   netlify deploy --prod --dir=dist
   ```

3. **Configure Environment Variables**
   - Go to Netlify Dashboard → Site Settings → Environment Variables
   - Add your environment variables

4. **Set up Continuous Deployment**
   - Connect your Git repository
   - Set build command: `npm run build`
   - Set publish directory: `dist`

### Benefits
- ✅ Automatic deployments from Git
- ✅ Form handling
- ✅ Edge functions
- ✅ Built-in analytics

---

## 🖥️ **Option 4: Traditional Hosting (VPS/Shared)**

### Prerequisites
- Web server (Apache/Nginx)
- Node.js 18+ installed
- SSL certificate (Let's Encrypt recommended)

### Steps

1. **Build the Application**
   ```bash
   npm run build
   ```

2. **Upload Files**
   - Upload the `dist` folder contents to your web server
   - Place files in the web root directory

3. **Configure Web Server**

   **Apache (.htaccess)**
   ```apache
   RewriteEngine On
   RewriteBase /
   RewriteRule ^index\.html$ - [L]
   RewriteCond %{REQUEST_FILENAME} !-f
   RewriteCond %{REQUEST_FILENAME} !-d
   RewriteRule . /index.html [L]
   ```

   **Nginx**
   ```nginx
   location / {
       try_files $uri $uri/ /index.html;
   }
   ```

4. **Set up SSL Certificate**
   ```bash
   # Using Let's Encrypt
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Benefits
- ✅ Full server control
- ✅ Custom server configuration
- ✅ Can integrate with existing infrastructure

---

## 🔧 **Post-Deployment Configuration**

### 1. **Verify Deployment**
- [ ] Application loads correctly
- [ ] All pages are accessible
- [ ] AI chat functionality works
- [ ] Database connections are working
- [ ] File uploads work (blog images)

### 2. **Set up Monitoring**
- [ ] Configure error tracking (Sentry)
- [ ] Set up uptime monitoring
- [ ] Monitor database performance
- [ ] Track API usage

### 3. **Security Checklist**
- [ ] HTTPS is enabled
- [ ] Environment variables are secure
- [ ] API keys are not exposed
- [ ] Database RLS policies are active
- [ ] Regular security updates

### 4. **Performance Optimization**
- [ ] Enable gzip compression
- [ ] Set up CDN (Cloudflare)
- [ ] Optimize images
- [ ] Monitor Core Web Vitals

---

## 📊 **Monitoring & Maintenance**

### Health Checks
```bash
# Check application health
curl -f http://your-domain.com/health

# Check Docker container
docker ps
docker logs insurance-ai-hub

# Check Nginx status
sudo systemctl status nginx
```

### Log Monitoring
```bash
# Application logs
docker logs -f insurance-ai-hub

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# Supabase logs (Dashboard → Logs)
```

### Backup Strategy
1. **Database Backups**
   - Supabase provides automatic backups
   - Export data regularly: `npx supabase db dump`

2. **Application Backups**
   - Version control with Git
   - Regular Docker image backups
   - Environment variable backups

---

## 🚨 **Troubleshooting**

### Common Issues

**1. Application Won't Start**
```bash
# Check logs
docker logs insurance-ai-hub

# Check environment variables
docker exec insurance-ai-hub env | grep VITE_

# Restart container
docker-compose restart
```

**2. Database Connection Issues**
- Verify Supabase URL and anon key
- Check if project is active
- Review RLS policies

**3. AI Chat Not Working**
- Verify API keys in Supabase secrets
- Check Edge Function deployment
- Review function logs

**4. File Upload Issues**
- Check Supabase Storage policies
- Verify bucket configuration
- Review file size limits

---

## 🔄 **Updates & Maintenance**

### Application Updates
```bash
# Pull latest changes
git pull origin main

# Rebuild and redeploy
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Database Updates
```bash
# Apply new migrations
npx supabase db push

# Update Edge Functions
npx supabase functions deploy ai-chat
```

### Security Updates
```bash
# Update dependencies
npm audit
npm audit fix

# Update Docker images
docker-compose pull
docker-compose up -d
```

---

## 📈 **Scaling Considerations**

### Horizontal Scaling
- Use load balancer (Nginx, HAProxy)
- Multiple Docker containers
- Database read replicas
- CDN for static assets

### Vertical Scaling
- Upgrade server resources
- Optimize database queries
- Implement caching (Redis)
- Use Supabase Pro plan

---

## 🎉 **Deployment Complete!**

Your Insurance AI Hub is now deployed and ready to serve customers! 

### Next Steps:
1. **Test all functionality** thoroughly
2. **Set up monitoring** and alerts
3. **Configure backups** and disaster recovery
4. **Plan marketing** and user acquisition
5. **Monitor performance** and optimize

### Support Resources:
- **Documentation**: See other `.md` files in the project
- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Docker Docs**: [docs.docker.com](https://docs.docker.com)

---

**Your Insurance AI Hub is now live and ready for business! 🚀**
