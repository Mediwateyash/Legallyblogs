const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Blog = require('./models/Blog');

dotenv.config();

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('MongoDB Connected')).catch(err => console.log(err));

const users = [
    { name: 'Yash Diwate', email: 'yash@gmail.com', password: '123456', role: 'Blogger', username: 'Yash Diwate' },
    { name: 'Namrata Diwate', email: 'namrata@gmail.com', password: '123456', role: 'Blogger', username: 'Namrata Diwate' },
    { name: 'Shubham Diwate', email: 'shubham@gmail.com', password: '123456', role: 'Blog_Analyzer', username: 'Shubham Diwate' }
];

const blogs = [
    {
        title: "The Future of Corporate Law in India",
        content: "Corporate law in India is undergoing a significant transformation with the introduction of new compliance regulations. Companies are now required to be more transparent than ever before. This shift is not just about following rules but about building trust with stakeholders. The Companies Act of 2013 was a watershed moment, but recent amendments have further tightened the noose on shell companies and financial irregularities. As we move forward, the role of independent directors and auditors becomes paramount. Legal professionals must stay updated with these dynamic changes to guide corporations effectively.",
        category: "Corporate Law",
        coverImage: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80",
        status: "Published",
        publishedAt: new Date(),
        likes: [],
        dislikes: [],
        views: 120
    },
    {
        title: "Understanding Your Constitutional Rights",
        content: "The Constitution of India is a living document that guarantees fundamental rights to every citizen. From the Right to Equality to the Right to Freedom of Speech, these provisions are the bedrock of our democracy. However, many citizens are unaware of the extent of their rights. For instance, the Right to Privacy, recently affirmed as a fundamental right by the Supreme Court, has far-reaching implications in the digital age. It protects individuals from unwarranted state surveillance and corporate data mining. Educating oneself about these rights is the first step towards empowerment.",
        category: "Constitutional Law",
        coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80",
        status: "Published",
        publishedAt: new Date(),
        views: 85
    },
    {
        title: "Criminal Justice Reform: A Need of the Hour",
        content: "The criminal justice system is often criticized for its slow pace and archaic procedures. With thousands of undertrials languishing in jails, the need for reform is urgent. Issues such as police reforms, judicial accountability, and victim rehabilitation need immediate attention. exploring restorative justice models could be a game-changer. Instead of solely focusing on punishment, restorative justice aims to repair the harm caused by crime. It involves the victim, the offender, and the community. This approach has shown promising results in reducing recidivism in other countries.",
        category: "Criminal Law",
        coverImage: "https://images.unsplash.com/photo-1589578527966-fdac0f44566c?auto=format&fit=crop&q=80",
        status: "Published",
        publishedAt: new Date(),
        views: 200
    },
    {
        title: "Intellectual Property Rights in the AI Era",
        content: "Artificial Intelligence is challenging traditional notions of intellectual property. Who owns the copyright to a piece of art created by an AI? The programmer, the user, or the AI itself? Current laws are ill-equipped to handle these questions. As AI tools become more ubiquitous, we are seeing a surge in lawsuits related to copyright infringement. The legal fraternity needs to establish clear guidelines to foster innovation while protecting human creativity. This debate is not just legal but also ethical and philosophical.",
        category: "Civil Law",
        coverImage: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80",
        status: "Published",
        publishedAt: new Date(),
        views: 150
    },
    {
        title: "Environmental Laws and Sustainable Development",
        content: "Balancing economic growth with environmental protection is the biggest challenge of our times. Environmental laws play a crucial role in ensuring sustainable development. The 'Polluter Pays' principle and the 'Precautionary Principle' are key pillars of environmental jurisprudence. However, enforcement remains a weak link. We typically see strict laws on paper but lax implementation on the ground. Public interest litigation (PIL) has been an effective tool for environmental activism in India, leading to landmark judgments protecting our forests and rivers.",
        category: "International Law", // Mapped to closest available
        coverImage: "https://images.unsplash.com/photo-1473186531569-829d841dc3c6?auto=format&fit=crop&q=80",
        status: "Published",
        publishedAt: new Date(),
        views: 95
    },
    {
        title: "Family Law: Navigating Divorce and Custody",
        content: "Family law disputes are emotionally taxing and legally complex. Recent trends show a rise in mutual consent divorces, which is a positive sign of amicable conflict resolution. However, child custody battles remain contentious. The welfare of the child is the paramount consideration for the courts. Joint parenting plans are gaining traction as they allow the child to maintain a relationship with both parents. Understanding the legal framework can help families navigate these difficult times with dignity and fairness.",
        category: "Family Law",
        coverImage: "https://images.unsplash.com/photo-1633613286991-611fe299c4be?auto=format&fit=crop&q=80",
        status: "Published",
        publishedAt: new Date(),
        views: 110
    }
];

const seedDB = async () => {
    try {
        // 1. Create/Get Users
        const dbUsers = [];
        for (const u of users) {
            let user = await User.findOne({ email: u.email });
            if (!user) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(u.password, salt);
                user = await User.create({
                    username: u.username,
                    email: u.email,
                    password: hashedPassword,
                    role: u.role
                });
                console.log(`Created user: ${u.username}`);
            } else {
                console.log(`User exists: ${u.username}`);
            }
            dbUsers.push(user);
        }

        // 2. Clear existing dummy blogs (optional, but good for clean slate if re-running)
        // await Blog.deleteMany({ title: { $in: blogs.map(b => b.title) } });

        // 3. Create Blogs
        let blogCount = 0;
        for (const blogData of blogs) {
            // Assign random user from the created users (User 0 and 1 are Bloggers)
            const randomUser = dbUsers[Math.floor(Math.random() * 2)]; // Only Yash or Namrata (Bloggers)

            // Check if blog exists
            const exists = await Blog.findOne({ title: blogData.title });
            if (!exists) {
                await Blog.create({
                    ...blogData,
                    author: randomUser._id,
                    likes: [],
                    dislikes: [],
                    comments: []
                });
                blogCount++;
            }
        }
        console.log(`Seeded ${blogCount} new blogs.`);

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDB();
