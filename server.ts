import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const DATA_FILE = path.join(process.cwd(), 'data.json');

// Interface representation for in-memory & file storage
interface AppData {
  customers: any[];
  services: any[];
  gatewayConfig: any;
  reminders: any[];
}

// Read data helper
function readData(): AppData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading data file, using empty default:', err);
  }
  return { customers: [], services: [], gatewayConfig: {}, reminders: [] };
}

// Write data helper
function writeData(data: AppData) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing data file:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Endpoints
  app.get('/api/data', (req, res) => {
    const data = readData();
    res.json(data);
  });

  // Customer endpoints
  app.post('/api/customers', (req, res) => {
    const data = readData();
    const customer = req.body;

    if (!customer.id) {
      // Create new
      customer.id = String(Date.now());
      data.customers.push(customer);
    } else {
      // Edit existing
      const index = data.customers.findIndex((c) => c.id === customer.id);
      if (index !== -1) {
        data.customers[index] = customer;
      } else {
        data.customers.push(customer);
      }
    }

    writeData(data);
    res.json({ success: true, customer });
  });

  app.delete('/api/customers/:id', (req, res) => {
    const data = readData();
    const { id } = req.params;

    // Filter out customer
    data.customers = data.customers.filter((c) => c.id !== id);
    // Filter out services belonging to this deleted customer
    data.services = data.services.filter((s) => s.customerId !== id);

    writeData(data);
    res.json({ success: true });
  });

  // Services endpoints
  app.post('/api/services', (req, res) => {
    const data = readData();
    const service = req.body;

    if (!service.id) {
      service.id = 's_' + Date.now();
      data.services.push(service);
    } else {
      const index = data.services.findIndex((s) => s.id === service.id);
      if (index !== -1) {
        data.services[index] = service;
      } else {
        data.services.push(service);
      }
    }

    writeData(data);
    res.json({ success: true, service });
  });

  app.delete('/api/services/:id', (req, res) => {
    const data = readData();
    const { id } = req.params;

    data.services = data.services.filter((s) => s.id !== id);

    writeData(data);
    res.json({ success: true });
  });

  // Gateway configurations endpoints
  app.post('/api/gateway', (req, res) => {
    const data = readData();
    data.gatewayConfig = req.body;

    writeData(data);
    res.json({ success: true, gatewayConfig: data.gatewayConfig });
  });

  // Automated trigger simulation endpoints
  app.post('/api/reminders/trigger', (req, res) => {
    const data = readData();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const logs: any[] = [];
    let count = 0;

    // Scan through all services
    data.services.forEach((service) => {
      const expiry = new Date(service.expiryDate);
      expiry.setHours(0, 0, 0, 0);

      const diffTime = expiry.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // If service is expired or expiring in less than 30 days and requires warning, and hasn't been renewed (status is pending or unpaid)
      const needsWarning = (diffDays <= 30) && (service.renewalStatus === 'unpaid' || service.renewalStatus === 'pending');

      if (needsWarning) {
        // Find owner details
        const customer = data.customers.find((c) => c.id === service.customerId);
        const customerName = customer ? customer.name : 'نامشخص';

        // Message texts
        const smsMsg = `مشترک گرامی ${customerName}، سرویس ${service.type === 'domain' ? 'دامنه' : service.type === 'server' ? 'سرور' : 'SSL'} شما (${service.name}) با مهلت ${diffDays <= 0 ? 'منقضی شده' : `${diffDays} روز`} نیاز به تمدید دارد. رویدادپرو.`;
        const baleMsg = `🔔 هشدار انقضای سرویس\n\nامیر/سرکار خانم ${customerName} گرامی، سرویس ${service.name} (${service.type === 'domain' ? 'دامنه' : service.type === 'server' ? 'سرور' : 'گواهی امنیتی SSL'}) شما در تاریخ ${service.expiryDate} منقضی می‌شود.\nباقی‌مانده: ${diffDays <= 0 ? 'منقضی شده ❌' : `${diffDays} روز ⚠️`}\n\nلطفا نسبت به تمدید فاکتور اقدام نمایید.\n-- سیستم رویداد پرو`;

        // Create log record for SMS
        if (data.gatewayConfig.smsApiKey) {
          const smsLog = {
            id: 'r_sms_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            serviceId: service.id,
            serviceName: service.name,
            customerName,
            channel: 'sms',
            status: 'sent',
            sentAt: new Date().toISOString(),
            message: smsMsg
          };
          logs.push(smsLog);
          data.reminders.unshift(smsLog);
          count++;
        }

        // Create log record for Bale
        if (data.gatewayConfig.baleToken) {
          const baleLog = {
            id: 'r_bale_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
            serviceId: service.id,
            serviceName: service.name,
            customerName,
            channel: 'bale',
            status: 'sent',
            sentAt: new Date().toISOString(),
            message: baleMsg
          };
          logs.push(baleLog);
          data.reminders.unshift(baleLog);
          count++;
        }
      }
    });

    // Save logs to data.json
    writeData(data);

    res.json({
      success: true,
      scannedCount: data.services.length,
      triggeredCount: count,
      newLogs: logs
    });
  });

  // Manual remind send endpoint for admins
  app.post('/api/reminders/send', (req, res) => {
    const data = readData();
    const { serviceId, channel, message } = req.body;

    const service = data.services.find((s) => s.id === serviceId);
    if (!service) {
      return res.status(404).json({ success: false, error: 'سرویس یافت نشد.' });
    }

    const customer = data.customers.find((c) => c.id === service.customerId);
    const customerName = customer ? customer.name : 'نامشخص';

    const newLog = {
      id: 'r_manual_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      serviceId,
      serviceName: service.name,
      customerName,
      channel,
      status: 'sent',
      sentAt: new Date().toISOString(),
      message
    };

    data.reminders.unshift(newLog);
    writeData(data);

    res.json({ success: true, log: newLog });
  });

  // Healthcheck endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // Serve Frontend configuration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[RooydadPro] Server running on port ${PORT}`);
  });
}

startServer();
